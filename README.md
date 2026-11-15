# Prexams Lebanon

A past-exam sharing platform for Lebanese universities. Students browse by university → major → course, preview and download exams, and upload their own instantly (no approval queue), optionally anonymously.

| Layer | Stack |
|---|---|
| API | .NET 10, ASP.NET Core, EF Core 10, SQL Server, JWT auth — Clean Architecture (`Domain`, `Application`, `Infrastructure`, `API`) |
| Client | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Lucide icons |

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- SQL Server reachable at `localhost` (Windows authentication; LocalDB/Express/Developer all work)
- Node.js 20+ and npm

## Run it

### 1. API (http://localhost:5241)

```bash
dotnet run --project src/PrexamsLebanon.API --urls http://localhost:5241
```

On startup the API creates the `PrexamsLebanonDb` database, applies all EF migrations, and seeds the reference data and admin account (idempotent — safe to run repeatedly).

Connection string: `src/PrexamsLebanon.API/appsettings.json` → `ConnectionStrings:DefaultConnection`.

### 2. Client (http://localhost:5173)

```bash
cd client
npm install
cp .env.example .env      # sets VITE_API_BASE_URL
npm run dev
```

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5241` | Base URL of the API |

Production build: `npm run build` (type-checks with `tsc -b`, then bundles to `client/dist`).

If you serve the client from another origin, add it to `Cors:AllowedOrigins` in the API settings.

## Default admin account

| Email | Password |
|---|---|
| `admin@prexams.lb` | `Admin123!` |

The admin panel is at `/admin` (Overview, Uploads, Catalog, Users, Messages). **Change this password before deploying anywhere public** — it is created on first start and logged as a warning. Override it via `Seed:AdminEmail` / `Seed:AdminPassword`.

## Configuration to know about

- **JWT signing key.** `Jwt:Key` (≥ 32 chars) is required; the API refuses to start without one. A development-only key is in `appsettings.Development.json`. In any other environment set `Jwt__Key` as an environment variable or user secret.
- **Uploads** are stored in `src/PrexamsLebanon.API/wwwroot/uploads` (whitelisted types, 25 MB max). Back this folder up with the database.
- **Rate limits** (per IP): auth 10/min, uploads 30/10 min, contact + reports 5/10 min.

## Seed data

- 20 Lebanese universities (AUB, LAU, USJ, LU, AUST, UOB, NDU, BAU, LIU, HU, UPA, USEK, AUL, ULS, JU, IUL, MUBS, RHU, MU, PU).
- AUB, LAU, USJ, LU and AUST include majors and ~128 courses. The other 15 start with two generic majors (Computer Science, Business Administration) and no courses; add real ones from **Admin → Catalog** or let students add courses while uploading.
- Course codes/titles were written from catalog conventions, not scraped from official catalogs — review them before launch. USJ codes are placeholders.

## Features

- **Auth** — instant sign-up (full name, username, email, password, optional university/major/graduation year), JWT login, server-side sign-out (token revocation). Roles: `Student`, `Admin`.
- **Browse** — global instant search, university directory, university pages by major, course pages filterable by type/semester/year/professor, document pages with in-browser PDF/image preview and download counter, report button.
- **Upload** — cascading university → major → course picker with "add missing course", drag-and-drop, progress bar, per-upload anonymity.
- **Privacy Mode** — hides a user's identity everywhere (directory, leaderboard, profile) and shows all their uploads — past and future — as "Anonymous".
- **Community** — member directory and public profiles; private profiles show a "private" state.
- **Admin** — analytics, searchable/filterable uploads table (edit metadata, delete record + file, review reports, see real identity behind anonymous uploads), university/major/course manager, user role/ban/delete, contact-form inbox.

## Project layout

```
src/
  PrexamsLebanon.Domain          entities, enums
  PrexamsLebanon.Application     DTOs, service interfaces, exceptions
  PrexamsLebanon.Infrastructure  EF Core, migrations, seeding, services, file storage, JWT
  PrexamsLebanon.API             controllers, auth/CORS/rate-limit setup
client/                          React app (src/pages, src/components, src/lib)
```

New migration: `dotnet ef migrations add <Name> --project src/PrexamsLebanon.Infrastructure --startup-project src/PrexamsLebanon.API --output-dir Persistence/Migrations`
(the EF tool is pinned in `dotnet-tools.json`; run `dotnet tool restore` once).

## Known limitations

- Uploads are validated by file extension, not by inspecting file contents.
- Role changes and bans invalidate a user's existing tokens, so they need to sign in again.
- Files are directly reachable at `/uploads/...` (with `nosniff`); downloads through the API are what increment the counter.
