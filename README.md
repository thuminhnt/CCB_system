# [CCB System](https://ccb-system.vercel.app)

CCB System is a Vietnamese community portal where veterans can find former comrades, document their service and share memories. Families, students and other visitors can explore Vietnamese history through a timeline, biographies, photographs and archival material. Community organizers use the same site to publish news, coordinate events and manage registrations.

[Live demo](https://ccb-system.vercel.app) · [Backend](CCB_API/) · [Frontend](CCB_WEB/) · [Local configuration](CONFIGURATION.md)

## Video walkthrough

**[Watch or download the full walkthrough · 03:36](https://cdn.jsdelivr.net/gh/thuminhnt/CCB_system@0ce4259/doc/demo/ccb-system.mp4)** · [Video file on GitHub](doc/demo/ccb-system.mp4)

The recording includes Vietnamese captions and 11 chapters. Click the preview to open the full video.

[![CCB System preview showing the history portal, AI assistant, veterans’ dashboard and admin tools](https://cdn.jsdelivr.net/gh/thuminhnt/CCB_system@0ce4259/doc/demo/preview.gif)](https://cdn.jsdelivr.net/gh/thuminhnt/CCB_system@0ce4259/doc/demo/ccb-system.mp4)

**Member · 00:00–01:08** — Start with registration, password recovery and sign-in. Follow a historical event into the archive, save it, browse community updates, check event eligibility and ask the assistant how to find a veteran on the map.

**Veteran · 01:08–01:40** — Review a personal dashboard, open a service record and a photo album, then check connection requests, event registrations and notifications.

**Admin · 01:40–03:36** — Explore both reporting dashboards and the management tools below. The walkthrough previews forms without sending announcements or changing live permissions.

| Start | Admin workflow |
| --- | --- |
| 01:40 | Read community totals, explore the province map and switch between activity reports. |
| 01:52 | Search accounts, review roles, open the Excel import tool and inspect a veteran’s service history. |
| 02:12 | Manage military units, regions, historical periods, events and notable figures. |
| 02:36 | Draft news, review publication status, organize media and create topic tags. |
| 03:00 | Manage community initiatives, configure events and inspect participant lists. |
| 03:20 | Review connections, compose a targeted announcement and inspect the audit log. |

## What to try

| Role | Features |
| --- | --- |
| Visitor | Explore the [historical timeline](https://ccb-system.vercel.app/history), [digital library](https://ccb-system.vercel.app/library) and [news](https://ccb-system.vercel.app/news). Search the [directory](https://ccb-system.vercel.app/veterans) or select a province on the [map](https://ccb-system.vercel.app/veterans/map). |
| Member | Sign in with Google or a local account. Save items for later, write [community posts](https://ccb-system.vercel.app/posts), comment, react, follow [community initiatives](https://ccb-system.vercel.app/community) and register for eligible [events](https://ccb-system.vercel.app/events). |
| Veteran | Manage a profile, service history and photo albums. Find former comrades, respond to connection requests and track registrations from the [veteran portal](https://ccb-system.vercel.app/veteran/home). |
| Admin | Manage accounts, veteran records, reference data, publications, events and registrations. Review statistics, send announcements and trace changes in the audit log. |
| AI Assistant | Ask for directions in Vietnamese, follow up in the same conversation and open suggested pages. |

### AI assistant and veteran search

Open **Hỏi đáp** and ask “Làm sao để tìm đồng đội?” Follow up with “Xem trên bản đồ ở đâu?” Choose **Bản đồ** and select a province to narrow the list. The assistant uses Groq and can fall back to built-in guidance and portal search when the model is unavailable.

![The CCB assistant explains how to locate former comrades using the map](https://cdn.jsdelivr.net/gh/thuminhnt/CCB_system@0ce4259/doc/demo/assistant.jpg)

### Demo access

Use the shared [Veteran demo account](https://ccb-system.vercel.app/login) to explore the dashboard, connections and registration history.

| Role | Email | Password |
| --- | --- | --- |
| Veteran | `veteran@ccb.vn` | `123456` |

Please leave the shared account unchanged and keep personal information out of the demo. For the Admin tour, jump to **01:40** in the video. The [setup guide](CONFIGURATION.md) includes all three local test accounts.

## This repository

- [CCB_API](CCB_API/) — ASP.NET Core 10 Web API, Entity Framework Core, PostgreSQL and SignalR notifications.
- [CCB_WEB](CCB_WEB/) — React, TypeScript and Vite with Vietnamese and English interfaces.
- [Tests](tests/) — API checks and Playwright browser scenarios.
- [Configuration and deployment](CONFIGURATION.md) — local setup, demo data, integrations, verification, troubleshooting and deployment on Supabase, Railway and Vercel.
