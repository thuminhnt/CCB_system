# CCB System

CCB System is a Vietnamese community portal where veterans can find former comrades, document their service and share memories. Families, students and other visitors can explore Vietnamese history through a timeline, biographies, photographs and archival material. Community organizers use the same site to publish news, coordinate events and manage registrations.

[Live demo](https://ccb-system.vercel.app) · [Backend](CCB_API/) · [Frontend](CCB_WEB/) · [Local configuration](CONFIGURATION.md)

## Video walkthrough

**[Watch the full walkthrough](https://ccb-system.vercel.app/assets/ccb-walkthrough.html)**

[![CCB System walkthrough preview](https://ccb-system.vercel.app/assets/ccb-walkthrough.gif)](https://ccb-system.vercel.app/assets/ccb-walkthrough.html)

The video follows three sign-in roles with a visible pointer and Vietnamese captions. Use the chapter buttons to jump to a feature.

| Start | Workflow |
| --- | --- |
| 00:00 | **Member** · Sign in, open a historical record, save it, browse events, select a province and ask the AI assistant for directions. |
| 00:57 | **Veteran** · Review the dashboard, check requests and registrations, open a service record, edit memories and read notifications. |
| 01:28 | **Admin** · Switch between dashboard reports. |
| 01:31 | Search accounts, switch to veteran records, inspect service history and open the Excel import tool. |
| 01:46 | Open management tools for military units, regions and historical periods. |
| 02:01 | Open the editors for historical events, notable figures and news. |
| 02:16 | Work with the media library and topic tags. |
| 02:25 | Review community initiatives, community events and participant lists. |
| 02:46 | Review connection requests, type an announcement and inspect the audit log. |

The admin segment shows editing and filtering in the app, including a draft announcement and forms for creating content.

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

Please leave the shared account unchanged and keep personal information out of the demo. Select **Admin · Tổng quan** in the video player to start the Admin tour. The [setup guide](CONFIGURATION.md) includes all three local test accounts.

## This repository

- [CCB_API](CCB_API/) — ASP.NET Core 10 Web API, Entity Framework Core, PostgreSQL and SignalR notifications.
- [CCB_WEB](CCB_WEB/) — React, TypeScript and Vite with Vietnamese and English interfaces.
- [Tests](tests/) — API checks and Playwright browser scenarios.
- [Configuration and deployment](CONFIGURATION.md) — local setup, demo data, integrations, verification, troubleshooting and deployment on Supabase, Railway and Vercel.
