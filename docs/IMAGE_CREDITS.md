# Eventra 2.0 — Photographic Asset Credits & License Manifest

All visual photography integrated into Eventra is locally stored under `apps/web/public/images/` as center-cropped, optimized WebP assets (`1600×900` detail/hero covers, `800×450` card variants, `320×180` thumbnails, and `1600×1200` editorial authentication artwork). Zero watermarks, copyrighted posters, or unstable external hotlinks are used at runtime.

**Download Date:** 2026-12-11  
**Total Base Photographs:** 16 (`47` WebP variant files)  
**Total On-Disk WebP Size:** `2,791.2 KB` (`~2.73 MiB`)  
**Optimization Tooling:** Python Pillow `12.3.0` (`ImageOps.fit` Lanczos resampling, WebP quality tuned within `< 50 KB` thumbnails, `< 150 KB` cards, `< 300 KB` hero covers)

---

## Asset Inventory & Provenance

| Local Asset Path (`apps/web/public/images/`) | Variants & Sizes | Dimensions | Photographer / Creator | Source | License | Original Page URL | Associated Event / Component |
|---|---|---|---|---|---|---|---|
| `events/technology/india-edge-cloud-summit.webp` | `1600w` (`62 KB`), `800w` (`23 KB`), `320w` (`6 KB`) | `1600×900` / `800×450` / `320×180` | Headway | Unsplash | Unsplash License | https://unsplash.com/photos/crowd-of-people-sitting-on-chairs-inside-room-F2KRf_QfCqw | `EVT-CONF-BLR27` (India Edge & Cloud Systems Summit) |
| `events/music/monsoon-acoustic-sessions.webp` | `1600w` (`51 KB`), `800w` (`21 KB`), `320w` (`6 KB`) | `1600×900` / `800×450` / `320×180` | Jacek Dylag | Unsplash | Unsplash License | https://unsplash.com/photos/man-playing-acoustic-guitar-selective-focus-photography-hUHzaiAHuUc | `EVT-CONC-MUM27` (Monsoon Acoustic Sessions Live) |
| `events/sports/capital-t20-floodlight-clash.webp` | `1600w` (`176 KB`), `800w` (`52 KB`), `320w` (`9 KB`) | `1600×900` / `800×450` / `320×180` | Zoshua Colah | Unsplash | Unsplash License | https://unsplash.com/photos/a-cricket-stadium-filled-with-lots-of-people-UvGtaCC1eVs | `EVT-SPRT-DEL27` (Capital T20 Floodlight Clash) |
| `events/entertainment/the-glass-veranda-play.webp` | `1600w` (`42 KB`), `800w` (`17 KB`), `320w` (`5 KB`) | `1600×900` / `800×450` / `320×180` | Kyle Head | Unsplash | Unsplash License | https://unsplash.com/photos/silhouette-of-three-performers-on-stage-p6rNTdAPbuk | `EVT-THTR-CHN27` (The Glass Veranda — Stage Play) |
| `events/workshops/typescript-tdd-workshop.webp` | `1600w` (`86 KB`), `800w` (`33 KB`), `320w` (`8 KB`) | `1600×900` / `800×450` / `320×180` | Christopher Gower | Unsplash | Unsplash License | https://unsplash.com/photos/a-macbook-with-lines-of-code-on-its-screen-on-a-busy-desk-m_HRfLhgABo | `EVT-WKSH-HYD27` (Zero-Downtime TypeScript TDD Workshop) |
| `events/culture/deccan-crafts-culinary-festival.webp` | `1600w` (`157 KB`), `800w` (`63 KB`), `320w` (`16 KB`) | `1600×900` / `800×450` / `320×180` | Chris Slupski | Unsplash | Unsplash License | https://unsplash.com/photos/people-walking-between-food-stalls-under-chinese-lanterns-tCM6cQjIQ7Q | `EVT-FEST-PUN27` (Deccan Crafts & Culinary Festival) |
| `events/music/winter-symphony-retrospective.webp` | `1600w` (`49 KB`), `800w` (`21 KB`), `320w` (`7 KB`) | `1600×900` / `800×450` / `320×180` | Larisa Birta | Unsplash | Unsplash License | https://unsplash.com/photos/people-playing-violin-inside-dim-room-slbOcNlWNHA | `EVT-PAST-BLR26` (Winter Symphony Retrospective) |
| `categories/concert.webp` | `1600w` (`236 KB`), `800w` (`78 KB`), `320w` (`16 KB`) | `1600×900` / `800×450` / `320×180` | Manuel Nägeli | Unsplash | Unsplash License | https://unsplash.com/photos/music-group-performing-on-stage-with-empty-audience-seats-NsgsQjHA1mM | `CONCERT` category fallback |
| `categories/conference.webp` | `1600w` (`186 KB`), `800w` (`46 KB`), `320w` (`10 KB`) | `1600×900` / `800×450` / `320×180` | Jakob Dalbjörn | Unsplash | Unsplash License | https://unsplash.com/photos/people-inside-conference-cuKJre3nyYc | `CONFERENCE` category fallback |
| `categories/sports.webp` | `1600w` (`108 KB`), `800w` (`39 KB`), `320w` (`8 KB`) | `1600×900` / `800×450` / `320×180` | David Chau | Wikimedia Commons | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:MCG_at_night_from_Eureka_Tower.jpg | `SPORTS` category fallback |
| `categories/theatre.webp` | `1600w` (`90 KB`), `800w` (`35 KB`), `320w` (`8 KB`) | `1600×900` / `800×450` / `320×180` | Rob Laughter | Unsplash | Unsplash License | https://unsplash.com/photos/red-theater-curtain-WW1jsInXgwM | `THEATRE` category fallback |
| `categories/workshop.webp` | `1600w` (`61 KB`), `800w` (`24 KB`), `320w` (`6 KB`) | `1600×900` / `800×450` / `320×180` | Arnold Francisca | Unsplash | Unsplash License | https://unsplash.com/photos/turned-on-macbook-pro-wit-programming-codes-display-f77Bh3inUpE | `WORKSHOP` category fallback |
| `categories/festival.webp` | `1600w` (`181 KB`), `800w` (`72 KB`), `320w` (`17 KB`) | `1600×900` / `800×450` / `320×180` | KXITHVISUALS | Unsplash | Unsplash License | https://unsplash.com/photos/people-eat-on-street-foods-nYq3nW9Z9ok | `FESTIVAL` category fallback |
| `categories/other.webp` | `1600w` (`252 KB`), `800w` (`88 KB`), `320w` (`16 KB`) | `1600×900` / `800×450` / `320×180` | Alina Grubnyak | Unsplash | Unsplash License | https://unsplash.com/photos/group-of-people-sitting-on-floor-R84Oy89aNKs | `OTHER` category fallback (Exhibitions & Gatherings) |
| `auth/editorial-stage.webp` | `1600w` (`93 KB`), `800w` (`30 KB`) | `1600×1200` / `800×600` | Yvette de Wit | Unsplash | Unsplash License | https://unsplash.com/photos/stage-light-front-of-audience-NYrVisodQ2M | `AuthShell` panel (`/login`, `/register`) |
| `branding/universal-fallback.webp` | `1600w` (`108 KB`), `800w` (`38 KB`), `320w` (`9 KB`) | `1600×900` / `800×450` / `320×180` | ARTO SURAJ | Unsplash | Unsplash License | https://unsplash.com/photos/empty-theater-auditorium-with-rows-of-wooden-seats-N0xZnXCqCYg | Universal photographic fallback (`UNIVERSAL_FALLBACK_IMAGE`) |

---

## License Notes

- **Unsplash License** (https://unsplash.com/license): Grants irrevocable, non-exclusive, worldwide permission to download, copy, modify, distribute, perform, and use photos for free, including for commercial and non-commercial purposes, without attribution required (recorded here voluntarily for complete engineering provenance).
- **Wikimedia Commons CC BY 2.0** (`MCG_at_night_from_Eureka_Tower.jpg` by David Chau): Creative Commons Attribution 2.0 Generic (https://creativecommons.org/licenses/by/2.0/), attributed above and cropped cleanly for landscape stadium display.
- **Representative Disclaimer**: All photographs illustrate the artistic mood and event discipline of fictional demonstration events and do not imply endorsement by featured venues, speakers, or performers.
