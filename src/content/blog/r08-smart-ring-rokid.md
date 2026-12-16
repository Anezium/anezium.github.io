---
title: "Using an R08 smart ring to control Rokid glasses"
date: "2026-12-03"
category: "rokid"
readTime: "5 min"
excerpt: "Sniffing Bluetooth packets from a cheap R08 smart ring so I don't have to tap my glasses in public."
---

Tapping the side of your AR glasses in the subway gets annoying fast. I bought a cheap R08 smart ring and wanted to use it as a small controller for my Rokid glasses instead.

## Sniffing the Bluetooth packets

With a simple BLE scanner app on Android, I logged the GATT notifications sent by the ring for each gesture. Each swipe or tap sends a short fixed byte code, so mapping them to Android actions and Rokid Nexus was super clean:

| Ring gesture | BLE packet | Action on glasses |
| :--- | :--- | :--- |
| Swipe up / down | `0xA1 · 0x02 / 0x03` | Scroll pages & notifications |
| Double tap | `0xA1 · 0x05` | Confirm / Open Nexus |
| Long press | `0xA1 · 0x09` | Start voice assistant |

```kotlin
// R08-Access-Bridge — map ring gesture to HUD action
when (packet.gestureCode()) {
    0x02 -> nexusBus.dispatch(HudAction.NEXT_PAGE)
    0x05 -> nexusBus.dispatch(HudAction.CONFIRM)
}
```

You can grab the APK and source on [GitHub](https://github.com/Anezium/R08-Access-Bridge).
