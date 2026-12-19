# Consumers

Every project that installs the kit, by a neutral id, and the exact tag it pins. Never name a
private project here; the owner keeps the mapping from id to project outside this repo.

Before a major release, check each consumer below and add its upgrade to the release's upgrade
note.

| Consumer | Pinned tag | Notes |
| --- | --- | --- |
| consumer-a | `v10.12.0` (on main) | first adopter |
| consumer-b | `v0.5.0` | migrating from another M3 library |
| consumer-c | `v0.5.0` | Next.js App Router on Workers; scheme on its own scope attribute |
| consumer-d | `v8.2.0` | Capacitor app; #95 and #96 verified in a real browser (2026-11-30) |
| consumer-e | `v9.4.0` | new React + Capacitor client |
| consumer-g | `v3.0.1` | new React 19 + Vite client; npm |
| consumer-h | `v10.8.0` | React 19 + Vite SPA on a Worker (Hono), plus server-rendered pages; footer menu (#112) |
| consumer-i | `v10.8.0` | React 19 + Vite SPA on a Worker; joined 2026-12-18 |

## Requests and bugs

File them as GitHub issues in the private repo `ui-kit-archive` (this public repo has issues turned
off), with the Kit request or Kit bug template, signed with the consumer id above. The kit's maintainer triages them, sets the release milestone and closes each issue from
the commit that ships it.

