---
name: Prexams Lebanon
description: A Swiss-grid academic workspace for finding and sharing past exams.
colors:
  indigo: "#3d52a0"
  indigo-deep: "#2f4080"
  periwinkle: "#7091e6"
  slate-blue: "#8697c4"
  mist: "#adbbda"
  lavender: "#ede8f5"
  navy: "#1f2c66"
  paper: "#f5f4fa"
  sheet: "#ffffff"
  ink: "#11142e"
  ink-soft: "#3f4462"
  ink-mute: "#666b8a"
  rule: "#dedbea"
  danger: "#b3261e"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, Noto Sans Arabic Variable, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 650
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Hanken Grotesk Variable, Noto Sans Arabic Variable, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Hanken Grotesk Variable, Noto Sans Arabic Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Hanken Grotesk Variable, Noto Sans Arabic Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hanken Grotesk Variable, Noto Sans Arabic Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.04em"
  code:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: "2px"
  md: "4px"
  lg: "8px"
spacing:
  unit: "8px"
  gutter: "24px"
  margin: "32px"
components:
  button-primary:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.indigo-deep}"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 16px"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 12px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  tag-code:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.code}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
---

# Design System: Prexams Lebanon

> **Status: updated after the overhaul build** (periwinkle palette, translucent header, spring hover, Arabic/RTL). The values above are the starting system, not yet verified against rendered code. After the first build, run `/impeccable document` to replace this seed with the resolved tokens. The previous look (blue/navy, Figtree and Bricolage Grotesque, rounded cards, CourseHero-style marketing density) is an anti-reference. Do not polish it.

## Overview

**Creative North Star: "The Reading Room Grid"**

A university reading room, drawn the way Swiss graphic design would draw it: a visible modular grid, one grotesque typeface, flush-left text, generous rules, and quiet depth. The interface is a workspace first. A student arrives with a course code in mind, and every screen puts the finder and the archive on a shared grid so the path from "I need this exam" to the file is short and legible.

Hierarchy comes from scale, weight, and position on the grid, not from color or ornament. Surfaces are white sheets on a cool paper ground. Depth is subtle: hairline rules do most of the separating, and a soft, low shadow appears only on things that float (menus, dialogs, the document preview). Color is almost absent. One cedar green carries action and selection.

**Key Characteristics:**
- Modular grid: 12 columns desktop, 4 mobile, visible through alignment and rules rather than decoration.
- One grotesque family for Latin and a matched Arabic face; weight and size do the hierarchy work.
- Hairline rules over boxes. Rectangles with small radii. No pills, no blobs, no gradients.
- Course codes, years, and counts set in tabular or mono figures so columns align.
- RTL is mirrored by the grid itself: logical properties everywhere, no left/right hardcoding.

## Colors

One family: the periwinkle-indigo palette from the brand reference, on a cool lavender-tinted neutral ground. Hue never competes; value and tint do the work.

### Brand
- **Indigo** (#3d52a0): primary actions, links, selected state, focus ring, the home hero field.
- **Periwinkle** (#7091e6): secondary accent, midterm and final tags, step tiles. Text on it is Ink, never white.
- **Slate Blue** (#8697c4): notes and syllabus tags, supporting tiles. Text on it is Ink.
- **Mist** (#adbbda): quiet fills, quiz and lab tags, emphasis on dark fields.
- **Lavender** (#ede8f5): washes, hero artwork, soft highlights.
- **Navy** (#1f2c66, deeper #161f4a): footer and the darkest tiles.

### Neutral
Paper (#f5f4fa) ground, Sheet (#ffffff) panels, Ink (#11142e) text, Ink Soft (#3f4462), Ink Mute (#666b8a), Rule (#dedbea) hairlines. All neutrals are tinted toward indigo.

### Semantic
Danger (#b3261e) for errors and destructive actions only.

### Named Rules
**The One Family Rule.** No hue outside the indigo family appears in the interface except Danger. Differentiate by value, saturation and role.
**The Stripe Rule.** A flat four-step bar (indigo, periwinkle, slate blue, mist) tops the page and the footer.

## Typography

**Display / Body Font:** Hanken Grotesk (variable), paired with Noto Sans Arabic (variable) for Arabic. Both set at matched x-heights, with the Arabic face listed second so mixed strings fall back cleanly.
**Mono Font:** Geist Mono (variable) for course codes, file sizes, and years.

**Character:** Crisp, neutral, slightly tight at display sizes. Hierarchy by size and weight, never by color. Flush-left (flush-start in RTL), ragged right, no centered body text.

### Hierarchy
- **Display** (650, 2.5rem, 1.05, -0.025em): page titles and the home finder headline. One per screen.
- **Headline** (600, 1.5rem, 1.2): section titles on the grid.
- **Title** (600, 1rem, 1.35): row titles, card titles, form group names.
- **Body** (400, 0.9375rem, 1.55): descriptions, forms, help text. Max line length 70ch.
- **Label** (600, 0.75rem, +0.04em, uppercase in Latin only): column headers, filter names, metadata keys. Arabic labels are never uppercased or letterspaced.
- **Code** (500, 0.8125rem): course codes, sizes.

### Named Rules
**The Tabular Rule.** Every number in a list or table uses tabular figures so columns align down the grid.
**The No-Tracking-in-Arabic Rule.** Letterspacing is zero in Arabic; Arabic joins break when tracked.

## Layout

A 12-column grid at desktop, 8 at tablet, 4 at mobile. 24px gutters, 32px outer margin at desktop, 16px at mobile. Base unit 8px; spacing steps are 8, 16, 24, 32, 48, 64. Content max-width 1200px.

The home page splits on the grid: a **finder** panel (search, university, major, course) spans the leading 5 columns; a **live archive** list (recent and popular exams) spans the trailing 7. On mobile, the finder stacks above the list. Internal pages follow a consistent frame: page title and breadcrumb on the first row, filters in a fixed side column on desktop (3 of 12) that collapses to a sheet on mobile, results in the remaining columns.

Lists are rows, not card grids: one exam per row with course code, title, type, semester, year, and size aligned to shared column lines. Row height is a stable 56px to 72px.

Use logical properties (`margin-inline-start`, `inset-inline-end`) everywhere. Directional icons (arrows, chevrons) flip under RTL.

## Elevation & Depth

Hairline-first, with three levels of depth:
- **Level 0, flat:** Paper ground, rules only.
- **Level 1, raised sheet:** Sheet panels with a 1px Rule border and `0 1px 2px rgb(16 20 24 / 0.04)`. Default for panels and inputs.
- **Level 2, floating:** menus, popovers, dialogs, the document preview: `0 8px 24px -8px rgb(16 20 24 / 0.16), 0 1px 3px rgb(16 20 24 / 0.08)`.

### Named Rules
**The Float-Only Rule.** Shadow means "this sits above the page." Anything that does not float gets a rule, not a shadow.

## Shapes

Small, honest rectangles: 2px for tags, 4px for controls, 8px for panels and dialogs. No fully rounded pills except avatars. No side-stripe accent borders, no decorative blobs, no gradient fills.

## Components

### Buttons
- **Primary:** Cedar fill, white text, 4px radius, 40px height, 16px horizontal padding, label in Title weight. Hover to Cedar Deep. One primary per view region.
- **Secondary:** Sheet fill, Ink text, 1px Rule Strong border.
- **Ghost:** text only, Cedar, underline on hover.
- **Focus:** 2px Cedar outline, 2px offset, on every interactive element.

### Inputs
Sheet fill, 1px Rule Strong border, 4px radius, 44px height. Focus: Cedar border plus the standard focus ring. Errors: Danger border with a message below; never color alone.

### Document row
A single 64px row on the grid: code tag (mono) · title and professor · type · semester · year · size · download action. Hover: Cedar Wash background. Selected or open: Cedar marker on the inline-start edge is not allowed (no side stripes); use background wash instead.

### Panels
Sheet, 1px Rule border, 8px radius, 24px padding, Level 1 depth. Never nest panels.

### Navigation
Top bar on Sheet with a bottom Rule. Wordmark at inline-start, primary links, search, auth/profile at inline-end. Active link: Ink text with a 2px Cedar underline. Collapses to a drawer on mobile with 44px tap targets.

### Tags
Mono code tags on Paper with 2px radius. Status tags (private, anonymous, admin) use Label type on Paper with a Rule border.

### Document preview
Floating Level 2 sheet on a Paper backdrop; the document is the focal element and chrome stays minimal.

### Motion
Short and functional: 120 to 180ms ease-out for hover, focus, and disclosure; 220ms for dialogs and drawers. Animate opacity and transform only. Respect `prefers-reduced-motion`.

## Do's and Don'ts

### Do
- **Do** align everything to the grid. If an element does not sit on a column line, justify it.
- **Do** put hierarchy in scale, weight, and position.
- **Do** keep Cedar rare and meaningful.
- **Do** use mono or tabular figures for codes and numbers.
- **Do** design every screen in LTR and RTL; mirror with logical properties.
- **Do** keep contrast at WCAG AA minimum, and touch targets at 44px.

### Don't
- **Don't** reproduce the CourseHero look: dense promotional banners, upsell strips, bright blue-on-white marketing blocks, stock-photo heroes, paywall-style teasers, or card grids stuffed with badges.
- **Don't** use gradients, glassmorphism, glow, or decorative blobs.
- **Don't** use side-stripe accent borders, pill buttons, or nested cards.
- **Don't** center body text or use centered hero layouts.
- **Don't** hardcode `left`/`right`, `ml-`/`mr-`, or `text-left`/`text-right`; use logical equivalents.
- **Don't** use shadows to separate things that do not float.

## Language and direction

English and Arabic are equal citizens. The active language is stored in `localStorage` (`prexams.lang`); switching reloads the page so strings and direction change together. All layout uses logical properties; directional icons flip under `rtl:`. Arabic uses Noto Sans Arabic with zero letter-spacing and no uppercase labels. Numerals stay Latin so codes, years and counts match across languages. English UI text is the translation key (`t("...")`, dictionary in `client/src/lib/ar.ts`).
