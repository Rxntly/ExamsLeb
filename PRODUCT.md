# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students at Lebanese universities who need past exams for a specific course, often under time pressure before an exam, and contributors who upload their own exams (optionally anonymously). Both audiences are equally important. Admins moderate the catalog, uploads, users, and contact messages.

## Product Purpose

Prexams Lebanon is a past-exam sharing platform. Students browse by university → major → course, preview and download exams, and upload their own instantly with no approval queue. Success: a student finds the right exam for their course in seconds, and contributing feels effortless enough that the archive keeps growing.

## Positioning

Exams already circulate in WhatsApp groups, Drive folders, and Telegram channels. Prexams makes them structured and instant: a browsable university → major → course catalog, in-browser PDF/image preview before download, global search, and uploads that go live immediately without approval.

## Operating Context

- Browsing hierarchy: 20 Lebanese universities (AUB, LAU, USJ, LU, AUST, and others) → majors → courses. Only five universities have real majors and courses seeded; the rest start with generic majors and rely on admin or student-added courses.
- Documents are filterable by type, semester, year, and professor.
- Admin panel at `/admin`: overview analytics, uploads, catalog, users, messages.

## Capabilities and Constraints

- Auth: instant sign-up, JWT login, server-side sign-out. Roles: Student, Admin.
- Upload: cascading university/major/course picker with "add missing course", drag-and-drop, progress, per-upload anonymity. Max 25 MB, whitelisted types.
- Privacy Mode: hides a user's identity everywhere and shows all their uploads as "Anonymous".
- Community: member directory and public profiles; private profiles show a "private" state.
- Report button on documents; contact form.
- Stack (existing): .NET 10 / ASP.NET Core / EF Core / SQL Server API; React 19, TypeScript, Vite, Tailwind CSS 4 client (`client/`).
- **Arabic and RTL support is required** (Arabic/English, right-to-left layout).
- Seeded course codes and titles were written from catalog conventions, not official catalogs; USJ codes are placeholders.

## Brand Commitments

Real brand assets exist (name "Prexams Lebanon"; a favicon is at `client/public/favicon.svg`). The specific logo, name treatment, and voice rules have not been described yet; confirm and record them before brand-sensitive work.

## Evidence on Hand

No testimonials, usage figures, or press are in the repo. Do not fabricate them. Seed data is real in structure but unverified in content.

## Product Principles

1. Speed to the right exam: every screen shortens the path from "I need this course's exam" to the file.
2. Zero-friction contribution: uploading must stay instant and low-effort; anonymity is a first-class choice, not a hidden setting.
3. Structure over chaos: the catalog hierarchy is the product's advantage over chat groups; keep it legible and correct.
4. Trust through restraint: moderation and reporting exist, but never gate the contributor.
5. Arabic and English are equal citizens.

## Accessibility & Inclusion

Arabic/RTL support required. Mobile use under time pressure is likely; keep tap targets and text legible on phones.
