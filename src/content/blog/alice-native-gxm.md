---
title: "Alice without vitaGL: writing a native SCE GXM renderer"
date: "2026-12-12"
category: "psvita"
readTime: "8 min"
excerpt: "Why I dropped vitaGL, moved to native 960×544 on 3 CPU cores, and got stable 30 FPS in fights."
---

Using an OpenGL wrapper on PS Vita is great to get something on screen fast. But in *American McGee’s Alice*, once rooms have lots of lightmaps and alpha effects, the Vita CPU hits its limit. To run at native **960×544** on a real console, I dropped vitaGL and wrote a native SCE GXM renderer.

## 3 cores & hardware gamma

The PS Vita has 4 CPU cores, and games can use 3 of them (the OS keeps one). Moving draw calls to a 3-core SMP pipeline and doing gamma directly in the GXM fragment shader made fights way smoother:

| Area (native 960×544) | Avg FPS | Lowest |
| :--- | :--- | :--- |
| Alice — Mad Hatter fight | 29.94 FPS | 27.25 FPS |
| Alice — Chess & elevator | 29.67 FPS | 23.98 FPS |
| Fatal Frame — Uncapped fight | 55.08 FPS | 29.89 FPS (30 cap) |

> Always test on the real Vita on your desk, never trust emulator FPS.

```sh
# Build native GXM port and check no vitaGL symbols are linked
make -C vita -j$(nproc) host-check host-renderer-check gxm
# -> vita/build/AmericanMcGeesAlice.vpk (ALICE1001)
```

Source code is on [GitHub](https://github.com/Anezium/American-McGees-Alice-PSVita-Port).
