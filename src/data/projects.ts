export type ProjectCategory = 'vita' | 'rokid' | 'reverse';

export interface Project {
  name: string;
  url: string;
  cat: ProjectCategory;
  spec: string;
  desc: string;
  home?: boolean;
}

export const PROJECTS: Project[] = [
  {
    name: "American McGee’s Alice",
    url: 'https://github.com/Anezium/American-McGees-Alice-PSVita-Port',
    cat: 'vita',
    spec: 'C++ · SCE GXM · 960×544',
    desc: 'Native PS Vita port with a custom SCE GXM renderer (no vitaGL), 3-core SMP and hardware gamma.',
    home: true,
  },
  {
    name: 'Rokid Nexus 2.0',
    url: 'https://rokid-nexus.anezium.me',
    cat: 'rokid',
    spec: 'Kotlin · RV101 · 29 ★',
    desc: 'Plugin platform and custom launcher for Rokid Glasses. One hub on the glasses, every feature is a phone APK.',
    home: true,
  },
  {
    name: 'Fatal Frame (MikuPan)',
    url: 'https://github.com/Anezium/MikuPan-PSVita',
    cat: 'vita',
    spec: 'C++ · WIP · 55 FPS',
    desc: 'Work in progress: native PS Vita port of Fatal Frame based on Himuro. Runs up to 55 FPS at 960×544 on real hardware.',
    home: true,
  },
  {
    name: 'RokidBrew & awesome-rokid',
    url: 'https://rokidbrew.anezium.me',
    cat: 'rokid',
    spec: 'Compose · 195 ★',
    desc: 'Community app store for Rokid glasses (Android app + web store, 31+ apps) and curated list of Rokid projects.',
    home: true,
  },
  {
    name: 'GhostLock — Fire TV Tank',
    url: 'https://github.com/Anezium/ghostlock-firetv-tank',
    cat: 'reverse',
    spec: 'C · MT8127 · 11 ★',
    desc: 'One-shot root for the Fire TV Stick 2: kernel exploit, build check, PC CLI, crash logs and debloat tools.',
    home: true,
  },
  {
    name: 'R08 Access Bridge',
    url: 'https://github.com/Anezium/R08-Access-Bridge',
    cat: 'rokid',
    spec: 'Java · BLE · 27 ★',
    desc: 'Use an R08 smart ring to control Rokid AR glasses over Bluetooth.',
  },
  {
    name: "Mirror’s Edge — PS Vita",
    url: 'https://github.com/Anezium',
    cat: 'vita',
    spec: 'WIP · UE3',
    desc: "Work in progress: porting Mirror’s Edge (UE3) to the PS Vita.",
  },
  {
    name: 'Alice: Madness Returns — PS Vita',
    url: 'https://github.com/Anezium',
    cat: 'vita',
    spec: 'WIP · UE3',
    desc: 'Work in progress: porting Alice: Madness Returns (UE3) to the PS Vita.',
  },
  {
    name: 'PSVitaAlive',
    url: 'https://github.com/Anezium/PSVitaAlive',
    cat: 'vita',
    spec: 'Homebrew Store',
    desc: 'Free and open-source homebrew store for PlayStation Vita.',
  },
  {
    name: 'Dwmfix',
    url: 'https://github.com/Anezium/Dwmfix',
    cat: 'reverse',
    spec: 'Windows · Win32',
    desc: 'Small Windows tool to fix stuttering on a second monitor caused by DWM.',
  },
];

export const ALSO_ON_GITHUB = [
  { name: 'Rokid-Lyrics (14★)', url: 'https://github.com/Anezium/Rokid-Lyrics' },
  { name: 'Rokid-APKs (45★)', url: 'https://github.com/Anezium/Rokid-APKs' },
  { name: 'Rokid-Live-Studio (21★)', url: 'https://github.com/Anezium/Rokid-Live-Studio' },
  { name: 'DragonBallScouter (6★)', url: 'https://github.com/Anezium/Rokid-DragonBallScouter' },
  { name: 'valenced-transcript', url: 'https://github.com/Anezium/valenced-transcript' },
  { name: 'Free-Transfert', url: 'https://github.com/Anezium/Free-Transfert' },
  { name: 'a23xq Magisk', url: 'https://github.com/Anezium/a23xq-dt2w-fix' },
];
