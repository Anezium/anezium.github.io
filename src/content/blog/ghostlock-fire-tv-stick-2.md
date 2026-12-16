---
title: "GhostLock: rooting an old Fire TV Stick 2 safely"
date: "2026-11-21"
category: "reverse"
readTime: "10 min"
excerpt: "How I built a one-shot root with strict build checks and crash logs for the MT8127 Fire TV Stick 2."
---

Old Amazon Fire TV sticks are full of bloatware and locked down for no reason. While working on a root for the Fire TV Stick 2 (`MT8127` / `tank`), my main rule was simple: don’t brick the device if the firmware doesn’t match.

## Strict build check before running anything

Kernel offsets change between builds. GhostLock checks the exact build fingerprint first and saves a crash log and backup through a PC CLI before touching memory.

| Device | Chip / Codename | Tested build |
| :--- | :--- | :--- |
| Fire TV Stick 2 | MT8127 (AFTT / tank) | `288.6.8.8_user_688805020` |

```sh
# Check fingerprint before running the exploit
ghostlock probe --device af-tank
# [OK] build matched · backup ready · safe to run
```

Code and tooling are on [GitHub](https://github.com/Anezium/ghostlock-firetv-tank).
