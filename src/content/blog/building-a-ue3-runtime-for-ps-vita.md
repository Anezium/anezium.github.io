---
title: "Building a reusable Unreal Engine 3 runtime for PS Vita"
date: "2026-12-20"
category: "psvita"
readTime: "7 min"
excerpt: "Why I'm building a custom UE3 engine base (VitaUE3) instead of one-off ports, the trade-offs I ran into, and why PhysX isn't worth it."
---

Lately I've been working on porting *Mirror's Edge* to the PlayStation Vita, running natively at **960×544** on real hardware. Both the Tutorial and the Prologue are already playable, but the real goal behind this project is bigger than a single port. I'm building **VitaUE3**, a reusable C++17 Unreal Engine 3 runtime for the PS Vita, so future UE3 ports don't have to start from zero every time. Both `VitaUE3` and the *Mirror's Edge* port are still in private repos while everything is a heavy work in progress, so I wanted to write down the thinking behind the project, the questions I had along the way, and why we made the choices we did.

<figure>
  <img src="/assets/blog/vitaue3/me-vita-parkour.webp" alt="Mirror's Edge running natively on a real PS Vita at 960x544, Faith mid-jump across sunny rooftops" width="960" height="544" loading="eager" />
  <figcaption>Mirror's Edge running natively on a real PS Vita at 960×544 through VitaUE3 (direct hardware capture, no streaming).</figcaption>
</figure>

## Why build a UE3 runtime from scratch?

Whenever people see a UE3 game running on Vita, the first reaction is usually the same: commercial UE3 games shipped on the console (*Borderlands 2*, *Mortal Kombat*, *Injustice*), and the PS3/Xbox 360 homebrew scene even has projects like **UDK Ultimate** to export UE3 games. So why not just grab UE3 or UDK and compile for Vita?

Because there is nothing to grab. Epic's official PS Vita UE3 branch was never publicly released or leaked, and of course we don't have the source code of retail games like *Mirror's Edge* either. If you want retail UE3 games running natively on a Vita, you have to rebuild the runtime yourself: package loading, the UnrealScript VM, Kismet level scripting, Matinee sequences, AnimTree blending, collision, streaming, audio, and a native GPU renderer.

## Why a custom runtime instead of recompiling the executable

Early on, I looked at the obvious alternative: static recompilation of the PC `.exe` or Xbox 360 `.xex` to ARM. On paper it sounds nice because you wouldn't have to reimplement engine functions by hand. In practice, the numbers kill the idea fast on a Vita. You end up with around 50 MB of translated code expecting a flat 4 GB address space and 512 MB of RAM, which simply doesn't fit inside a 32-bit Vita process limited to 365 MB of user RAM. Even if you forced it to boot, it would crawl at a few FPS on the Cortex-A9, and none of that work would help for another game.

The good thing about UE3 is that a huge part of a game's logic is just data. The compiled **UnrealScript bytecode** for the entire game is only about 1 MB in memory, alongside Kismet graphs and animation trees. So instead of translating the PC binary, the port is split in two. An offline PC cooker converts your own legal game files into Vita-friendly data (DXT textures, repacked HDR `RGB9E5` Beast lightmaps, fast BVH collision meshes, and lightweight IMA ADPCM audio), and a native C++17 runtime loads those packages, runs the original UnrealScript bytecode in a custom VM, and renders directly on Sony's `SceGxm` API without `vitaGL`. That way we own 100% of the memory layout.

## How two games turned into VitaUE3

This engine didn't actually start with *Mirror's Edge*. It started with my port of ***Alice: Madness Returns***, which runs on UE3 v690 from 2011 with big-endian console data. When I decided to test the exact same codebase on *Mirror's Edge* (an older, heavily customized 2008 DICE branch on UE3 v536, little-endian PC data), I wasn't sure how much would survive.

It turned out to be what really proved the idea could work. Even with three years and two totally different studios between them, **over 92% of the core `Core` and `Engine` native functions match verbatim**, and roughly 85 to 90% of the runtime is shared engine code. Only the game-specific layer (`TdGame` for Faith's parkour rules, or `AliceGame` for Alice's combat and abilities) has to be bridged per title.

<figure>
  <img src="/assets/blog/vitaue3/me-vita-raposa.webp" alt="Prologue rooftops in Mirror's Edge on PS Vita with the orange RAPOSA container and Beast bounce lighting" width="960" height="544" loading="lazy" />
  <figcaption>Prologue rooftops (SP01) on real PS Vita hardware, keeping DICE's baked Beast bounce lighting repacked into compact HDR atlases.</figcaption>
</figure>

Once that worked, I asked myself which game I should finish first, and whether I should stop everything to refactor `VitaUE3` into a super clean generic engine right away. I decided not to refactor too early. Building a generic engine in a vacuum is the best way to split things in the wrong places. Finishing *Mirror's Edge* first makes much more sense than *Alice*, because *Alice* has six long chapters where every single chapter adds new mechanics, puzzles, and mini-games. *Mirror's Edge* is shorter and much more consistent: once Faith's movement, animations, combat, and streaming are solid across the Tutorial and Prologue, most of the gameplay for the rest of the campaign is already done. Having two very different UE3 games alive on the same runtime tells us exactly where to split `engine` from `games`.

Long term, this could also get really interesting for **UDK** games. A lot of indie and student UDK projects from 2011 to 2015 were written almost 100% in UnrealScript, because Epic didn't give C++ source access in UDK. Once a solid UDK profile is in place, porting those games to Vita could require almost no custom C++ at all.

## "If we run the real scripts, why do dumb physics bugs still happen?"

This was one of the moments that really changed how I approach the project. After playing through the Tutorial and Prologue, a jump that worked fine in one area suddenly failed on a fence in the next level. My first reaction was confusion. If we run DICE's real UnrealScript bytecode in our VM, shouldn't Faith's physics be frozen and identical across the entire game? Why did we keep hitting weird movement bugs?

The answer is that UnrealScript is only half of the gameplay. For something like a coil jump, the script simply sets a variable saying "there are 60 units of extra jump height left". That value is already read properly by our VM. What actually applies that boost frame by frame and sweeps against walls is an invisible C++ virtual method compiled inside `MirrorsEdge.exe`. If our runtime didn't implement that method, or only wrote a rough "close enough" version of it, the jump feels almost right until one specific fence exposes the gap.

> Don't patch physics bugs level by level. Lock the movement core once, 1:1 against the PC game, and freeze it.

At the same time, decompiling the whole 31 MB PC executable would be a massive waste of time, because more than 98% of it is the Unreal Editor, Direct3D9, online services, and code the Vita will never touch. The sweet spot is much smaller than I expected. Across all 130 movement classes in *Mirror's Edge*, almost everything shares the same few hooks, so Faith's entire parkour and physics core comes down to around 30 to 40 native C++ functions, plus shared `Engine` functions like `FinishAnim`. So I set a strict rule: no more "good enough" guesses on physics or animations. We verify those functions directly against `MirrorsEdge.exe`, lock them with automated replay tests, and stop chasing the same bug across ten chapters. And every shared `Engine` fix we lock down automatically improves *Alice* and future `VitaUE3` games too.

## The PhysX dilemma: why I decided not to port it

Because I want the game to feel as faithful as possible, I seriously wondered whether we should bring **PhysX** to the Vita. On one hand, NVIDIA open-sourced PhysX 3.4 and newer under BSD-3, and commercial Vita UE3 games like *Borderlands 2* and *Mortal Kombat* did run PhysX on ARM. On the other hand, my gut told me it was a bad idea, because I still remember *Mirror's Edge* bringing PC graphics cards to their knees when PhysX was turned on.

Digging into how the game actually works made two big things clear. First, what destroyed PC GPUs in 2008 wasn't normal game physics; it was NVIDIA's marketing "Hardware PhysX" (tearable cloth banners, giant clouds of glass shards, GPU smoke), and all of that was already turned off on PS3 and Xbox 360. Second, and most importantly, **Faith's parkour, jumps, wall-runs, collisions, and combat don't use PhysX at all**. All of that runs on UE3's native collision sweeps. On consoles, PhysX is pretty much only used for one to three enemy ragdolls at a time and a few dropped guns.

Technically, running open-source PhysX 3.4 on the Vita CPU for two ragdolls would only take around 0.5 to 1.5 ms while a guard falls, and basically nothing once they go to sleep. The real killer isn't the CPU, it's **RAM**. We are already tight inside 365 MB, and PhysX needs its own static collision scene. That means duplicating the entire level's collision geometry in memory (+15 to 40 MB) just so a knocked-out cop can fall on the floor. Worse, PhysX 3.4 has a completely rewritten solver compared to 2008 PhysX 2.8, so even after weeks of integration work it still wouldn't be 1:1 with the PC game.

Instead, we have a small custom rigid-body ragdoll solver (under 400 lines of C++) plugged directly into our existing level collision and tuned with the exact mass, friction, and sleep constants from `MirrorsEdge.exe`. It uses zero extra collision RAM, costs less than 0.3 ms during a fall, and looks clean on real hardware. For `VitaUE3` long term, the door stays open: if a future UE3 game truly relies on heavy rigid-body physics for gameplay, we can plug in a proper physics backend then. For *Mirror's Edge*, it's just not worth the memory.

## The memory wall and the temptation of PSP2-GameOS

If there is one real wall when running UE3 on a PS Vita, it's memory. On a normal Vita you get **365 MB of user RAM** and **112 MB of GPU CDRAM**. That gets tight fast during level streaming, when the game tries to load the next rooftop zone while the current one is still on screen.

<figure>
  <img src="/assets/blog/vitaue3/me-vita-walkway.webp" alt="Sunlit architectural rooftop walkway in Mirror's Edge running on PS Vita" width="960" height="544" loading="lazy" />
  <figcaption>Covered rooftop walkway in the Prologue. Fitting zones and lightmaps cleanly inside 112 MB of GPU CDRAM is the real puzzle.</figcaption>
</figure>

Because of that, I took a serious look at **`PSP2-GameOS`**, a neat homebrew tool that reboots the Vita without LiveArea or Wi-Fi and frees up roughly **117 MB of extra RAM** (up to 482 MB) and **16 MB of extra CDRAM** (128 MB). On Vita, 16 MB of extra VRAM is huge, and it would make background streaming and higher-res textures way easier.

Still, I decided not to depend on it. First, it doesn't make the 444 MHz CPU or the GPU any faster. Second, it's still experimental and asks a lot from regular players: installing a kernel plugin, rebooting the console into a dedicated mode, and losing LiveArea and Wi-Fi until you exit. If you require that, most Vita owners simply won't bother. So the rule is clear: `VitaUE3` and *Mirror's Edge* must hit a steady **30 FPS on a stock Enso Vita** first. Once that works well, detecting `PSP2-GameOS` at startup as an optional bonus for a bigger streaming cache will be a nice extra, never a requirement.

## What stays shared, and what's next

Every UE3 game still brings its own quirks. Each studio wrote its own gameplay package, and different titles mix different third-party middlewares like Beast lightmaps, Scaleform Flash UI, Kynapse AI, or Wwise audio. You still have to support those per game, and version differences between 2008 and 2013 packages mean the loader has to rely on clean version profiles rather than random hacks. The nice part is that every engine fix or middleware bridge you add once stays in `VitaUE3` for the next game.

Right now my focus is simple: finish locking down 1:1 movement and animations in *Mirror's Edge*, kill the remaining streaming stalls so transitions stay smooth at 30 FPS on stock Vita hardware, and keep separating game-specific code from the `VitaUE3` core. Everything stays strictly clean-room with zero copyrighted files distributed, so just like other Vita ports, you will always use your own legal PC copy. More updates soon once the rest of the campaign starts opening up.
