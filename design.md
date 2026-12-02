# Design system: MVJ Lost & Found

Read this before touching any UI. Pair it with `knowledge.md` (working agreements) and the playbook's Material 3 rules.

## Direction
Modern SaaS, Material Design 3 (restrained, expressive touches), **light only**. MVJ brand: rust primary, orange secondary, teal for "found", on warm neutrals. No anime, no 3D, no glassmorphism, no purple gradients, no emoji, no text-character icons.

The site must never look empty. Every page has: a tonal `PageHeader` banner with shapes, real content or an illustrated empty state, and the animated SVG backdrop behind it.

## Tokens (app/globals.css, used as Tailwind classes)
- Surfaces: `bg-background`/`bg-surface` (#fff8f6), `bg-surface-container-lowest` (white cards), `-low`, `-container`, `-high`.
- Text: `text-on-surface`, `text-on-surface-variant`. Lines: `border-outline`, `border-outline-variant`.
- Brand: `bg-primary` (#b23f2a) + `text-on-primary`; `bg-primary-container` + `text-on-primary-container`; `secondary` (orange) and `-container`; `tertiary` (teal = found) and `-container`; `error` and `-container`.
- Never hard-code hex in components (the SVG art files are the only exception).

## Type
`font-display` (Plus Jakarta Sans) for headings, `font-sans` (Inter) for body. Page title `text-3xl/4xl font-bold`, section title `sectionTitleClass`, body `text-base`, helper `text-sm`.

## Shape and spacing
Buttons fully round. Fields `rounded-2xl`. Cards `rounded-3xl`. Hero and CTA bands `rounded-[40px]`, page banners `rounded-[32px]`. 4/8px rhythm, content width `max-w-6xl`, section gap `py-12`.

## Shared building blocks (app/(ui)/components)
| Need | Use |
| --- | --- |
| Button / link button | `Button`, `LinkButton` (`filled`, `tonal`, `outlined`, `text`; `loading` prop is mandatory on async actions) |
| Page title banner | `PageHeader({title, subtitle, actions})` |
| Card surface, input, label | `cardClass`, `inputClass`, `labelClass`, `hintClass` from `ui/styles.ts` |
| Labelled form control | `Field`, `Segmented` |
| Report card | `ItemCard`, `ItemGridSkeleton`, `EmptyState`, `ErrorNote` |
| Animated page art | `Backdrop` (in layout), `MotionRoot` (wrap a page for `data-hero`, `data-reveal`, `data-float`, `data-scan`) |

Destructive outlined buttons use the `!` overrides (`border-error! text-error!`).

## Illustration and imagery
All art is hand-drawn SVG in `public/art/` using the brand palette: `campus.svg` (hero strip), `shapes.svg` (banner), `calculator.svg`, `bottle.svg`. Add new art as SVG, never stock photos or copyrighted characters. Demo reports come from `node scripts/seed-demo.mjs` (`--clear` removes them).

## Motion (GSAP)
GSAP is for sequencing, scroll and SVG drawing; CSS handles hover and press. Rules: animate transforms and opacity only; short durations; wrap in `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`; client components only; clean up with `useGSAP`. The backdrop (`Backdrop.tsx`) drifts layers on scroll, spins and bobs shapes, and draws a dotted trail with DrawSVG.

## Interaction rules
Pointer cursor on every control, visible focus ring, springy press (`active:scale-95`), two-tone hover, loading state on every async button, skeleton + empty + error state on every data view, labels on every field, status shown as coloured text with a dot (no chips on plain text), lucide-react icons only.

## Content rules
Plain words, no marketing filler. Product name "Lost & Found", college "MVJ College of Engineering". Status wording: Lost, Found, Returned, Hidden, Flagged.

## Architecture constraints
UI talks to the backend only through `app/(ui)/lib/api-client.ts`. Page files in `app/*/page.tsx` stay thin wrappers. Prompts live in `.txt` files. npm only, `@latest`. Never start a dev server or run `next build` while the owner's server is running; verify with `npx tsc --noEmit` and `npx eslint .`.

## Page inventory
`/` home · `/community` reports · `/community/[id]` one report with its discussion · `/report` post · `/find` photo search · `/assistant` chat · `/login` auth · `/admin` moderation.

## Discussion (comments)
Every report has a Reddit-style thread (`Comments.tsx`): threaded replies, upvote toggle, Top/New sort, Markdown bodies, soft-deleted placeholders when a comment still has replies. Any signed-in user can delete any comment (prototype rule, like reports). Cards link to `/community/[id]` and show a comment count; sample and preview cards pass `linked={false}`.

## Mobile (below `md`, 768px)
Phones are a separate layout, not the desktop stacked. Rules:
- Navigation is an app bar on top (logo plus sign in/out and moderate icons, `SiteNav`) and a Material navigation bar at the bottom (`MobileNav`: Home, Reports, raised Report button, Photo, Tracker). No hamburger. The GSAP navbar pill only runs from `md` up.
- Page titles are plain text rows (no banner art). Page actions that duplicate the bottom bar are hidden.
- Lists become feeds: `ItemRow` (thumbnail left, details right) replaces `ItemCard` grids on phones. Home sections (How it works, Latest reports, example cards) use the `.carousel` swipe class, which turns into a grid at `md`.
- Filters sit in a sticky block under the app bar. Categories are a 4-column icon grid.
- Assistant is a full-screen messenger between the two bars. Report form has a fixed Back/Next bar above the tab bar and a collapsible preview. Photo search shows a horizontal 3-step progress. Side panels (`SideArt`) are desktop only.
- Respect safe areas (`env(safe-area-inset-*)`) on every fixed element, keep targets at least 44px, and never let anything scroll sideways.
