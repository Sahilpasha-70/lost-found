# Project knowledge

## Design decisions (current, full redesign)
- Full design system for agents: see `design.md` (tokens, components, art, GSAP rules). GSAP and SVG art are back, used only as described there.
- Direction: modern SaaS, Material Design 3 restrained. The earlier anime/3D/cinematic directions were rejected and removed (gsap, three, scene, comic panels).
- Mode: light only. Do not add a dark mode or toggle.
- Colour roles live in app/globals.css (M3 roles). Primary = MVJ rust, secondary = orange-brown, tertiary = teal for "found", on warm neutral surfaces.
- Fonts: Plus Jakarta Sans (headings, via font-display) and Inter (body).
- Icons: lucide-react only. No text characters or emoji as icons. No chips on plain text; status is coloured text with a dot.
- Layout: floating cutout navbar that shares the page container width (max-w-6xl, px-4/6). Radius: buttons and segmented controls fully round, fields rounded-2xl, cards rounded-3xl.
- Shared UI: components/Button.tsx (filled, tonal, outlined, text; loading state), components/ui/{styles,Field,Segmented}, ItemCard (+ skeleton, EmptyState, ErrorNote), PageHeader.
- Motion: CSS transitions only; respect prefers-reduced-motion.

## Working agreements
- Do not start dev or prod servers, and do not run `next build` while the user's dev server is running (it corrupts their .next cache). Verify with tsc and eslint.
