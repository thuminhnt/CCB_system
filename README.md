# [CCB System](https://ccb-system.vercel.app)

CCB System is a Vietnamese community portal for exploring historical records, finding veterans and joining local events.

[Live demo](https://ccb-system.vercel.app) · [Backend](CCB_API/) · [Frontend](CCB_WEB/) · [Local configuration](CONFIGURATION.md)

## Walkthrough

1. Open the [history portal](https://ccb-system.vercel.app/history) and choose a period to explore its timeline.
2. Look up a name in the [veterans directory](https://ccb-system.vercel.app/veterans) or explore the [map](https://ccb-system.vercel.app/veterans/map).
3. Browse [community events](https://ccb-system.vercel.app/events) and open an event to see its date, location and registration details.

## What to try

| Role | Features |
| --- | --- |
| Visitor | Search public profiles, read news and browse the digital library. |
| Member | Save items, share stories and register for events. |
| Veteran | Manage a personal profile, record memories and connect with former comrades. |
| Admin | Review registrations, manage portal content and view reports. |

### AI assistant

Open the chat button and ask “Làm sao để tìm đồng đội?” Follow up with “Xem trên bản đồ ở đâu?” to try a conversation in Vietnamese. The assistant uses Groq and can also suggest relevant pages and search results when the model is unavailable.

### Demo access

The public walkthrough is available without an account. [Sign in](https://ccb-system.vercel.app/login) to try member features. The [local setup guide](CONFIGURATION.md) covers demo accounts for development.

## This repository

- [CCB_WEB](CCB_WEB/) contains the React and TypeScript frontend built with Vite.
- [CCB_API](CCB_API/) contains the ASP.NET Core 10 API, Entity Framework Core migrations and PostgreSQL data access.
- [End-to-end tests](tests/e2e/) cover browser workflows.
