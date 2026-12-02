# Lost & Found · MVJ College of Engineering

A campus lost-and-found web app. Students report lost or found items, search by photo, ask an AI tracker for help, and discuss each report in a Reddit-style thread. Moderators can hide, restore or delete reports.

## What it does

- **Report an item** in three steps (type and photo, details, place and time) with a live preview.
- **Search by photo.** Every photo is shrunk to a 64-bit fingerprint (a perceptual "dHash"), so look-alike items surface even when the lighting differs.
- **AI tracker.** A chat assistant that searches live reports, reads photo matches, drafts a report for you to confirm, and can propose marking an item returned. It never changes anything until you press confirm.
- **Discussion on every report.** Threaded replies, upvotes, Top/New sorting and Markdown.
- **Reports board** with filters and search, and a **Moderation** queue.
- **Installable (PWA)** with its own icon, and a separate layout for phones.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP · SQLite (`node:sqlite`) · `sharp` for image hashing · OpenAI SDK pointed at NVIDIA NIM for the assistant · `lucide-react` icons.

## Before you start

| You need | Notes |
| --- | --- |
| **Node.js 22.13 or newer** | The app uses Node's built-in `node:sqlite`. It was built and tested on Node 26. Check with `node -v`. |
| **npm** | Comes with Node. Use npm, not yarn or pnpm. |
| **An NVIDIA API key** (optional) | Only the AI tracker needs it. Everything else works without it. Get a key at <https://build.nvidia.com>. |

## Setup, step by step

### 1. Get the code

Open a terminal in the folder that contains this project:

```bash
cd campus-lost-found
```

### 2. Install the packages

```bash
npm install
```

If npm reports a peer-dependency conflict, run `npm install --legacy-peer-deps` instead.

### 3. Create your environment file

Copy the example file, then open the copy and fill it in:

```bash
cp .env.example .env.local
```

| Variable | What it does |
| --- | --- |
| `NVIDIA_API_KEY` | Key for the AI tracker. Leave empty to run without it. The chat will then say it is not configured. |
| `NVIDIA_BASE_URL` | NVIDIA's OpenAI-compatible endpoint. The default is fine. |
| `NVIDIA_MODEL` | Model used by the tracker. Default: `meta/llama-3.3-70b-instruct`. |
| `ADMIN_EMAIL` | The account that registers with this email gets the admin role in the database. |
| `ALLOWED_EMAIL_DOMAIN` | Optional. For example `college.edu` limits sign-ups to that domain. Leave empty to allow any email. |

`.env.local` is ignored by git, so your key stays private.

### 4. Start the app

```bash
npm run dev
```

Open <http://localhost:3000>. The database file and the uploads folder are created automatically in `data/` the first time the app runs, so there is nothing to migrate or set up.

### 5. Create an account and try it

1. Open **Sign in** and choose **Create an account**.
2. **Report an item** (the red "+" button on phones). Add a photo if you have one.
3. Open **Search by photo** and upload a similar photo. The closest reports are ranked with a match percentage.
4. Open a report from the **Reports** page to read and join its discussion.
5. Open **Ask the tracker** and describe an item. Attach a photo to search with it (needs `NVIDIA_API_KEY`).
6. Open **Moderate** (the shield icon on phones) to review, hide or delete reports.

### 6. Optional: fill the app with sample data

```bash
node scripts/seed-demo.mjs          # adds 10 sample reports with drawn pictures
node scripts/seed-demo.mjs --clear  # removes them again
```

Sample reporters use `@demo.invalid` emails and cannot sign in. The home page already shows example cards on its own while the board is empty, so you only need this to test the board, search and moderation with more data.

## Where your data lives

| Path | Contents |
| --- | --- |
| `data/lostfound.db` | SQLite database: users, sessions, reports, comments, votes. |
| `data/uploads/` | Uploaded report photos. |

Both are ignored by git. To start from scratch, stop the app and delete the `data/` folder.

## Access rules (read this before sharing the app)

This is a prototype, and some rules are deliberately open:

- **Every signed-in user is both a user and an admin.** The switch is `EVERY_USER_IS_ADMIN` in `app/(common-lib)/constants.ts`. Set it to `false` for normal roles (the `ADMIN_EMAIL` account is then the only admin).
- **Any signed-in user can delete any report or comment.**
- Contact emails are only shown to signed-in users. Report photos are public.

Tighten these before putting the app in front of real students.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload. |
| `npm run build` | Production build. |
| `npm start` | Runs the production build. |
| `npm run lint` | ESLint. |
| `npx tsc --noEmit` | Type check. |
| `node scripts/seed-demo.mjs` | Add (or `--clear`) sample reports. |
| `node scripts/make-icons.mjs` | Rebuild the PNG app icons from `app/icon.svg`. |

## Opening the app on a phone

1. Put the phone and the computer on the same Wi-Fi.
2. Find the computer's local IP address and open `http://<that-ip>:3000` on the phone. Next.js may block unknown origins in development. If the page loads but is unstyled or not interactive, add the IP to `allowedDevOrigins` in `next.config.ts`.

Chrome's device mode (F12, then the phone icon) is the quickest way to check the phone layout.

## Production build and the installable app

```bash
npm run build
npm start
```

- **Stop `npm run dev` first.** Both write to the `.next` folder, and running a build while the dev server is up leaves the dev server serving broken styles.
- The service worker (`public/sw.js`) is registered in production only, and it deliberately removes itself on `localhost` and local-network addresses so it can never serve stale files while you work. The "Install app" button and offline page therefore only work on a real HTTPS deployment.
- Data is stored in a local SQLite file, so deploy to a host with a persistent disk (a VPS or container), not to a serverless platform.

## Project layout

```
app/
  page.tsx, community/, report/, find/, assistant/, login/, admin/   Pages (thin wrappers)
  community/[id]/            One report with its discussion
  (ui)/components/           All UI: cards, forms, comments, navigation, assistant
  (ui)/lib/api-client.ts     The only place the UI calls the backend
  (common-lib)/              Shared types and constants
  api/                       Route handlers
    (db)/                    SQLite access (users, items, comments)
    (services)/              Auth, image hashing, matching, assistant, uploads
    (prompts)/assistant.txt  The assistant's system prompt
public/                      Icons, offline page, service worker, SVG art
scripts/                     Demo data and icon generator
design.md                    Design system and rules for contributors
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Page looks unstyled, or the layout flashes then changes | Stop the dev server, run `rm -rf .next`, start again. In the browser open DevTools → Application → Service Workers → Unregister, then Clear site data. |
| "The assistant is not configured" | Add `NVIDIA_API_KEY` to `.env.local`, then restart `npm run dev`. |
| "Address already in use" | Another server is on port 3000. Stop it, or run `npm run dev -- -p 3001`. |
| Photo upload or photo search fails | Photos must be JPG, PNG or WebP, up to 5 MB. If `sharp` fails to install, delete `node_modules` and run `npm install` again. |
| A sign-up is rejected | `ALLOWED_EMAIL_DOMAIN` in `.env.local` limits which email domains can register. |
| Changed `.env.local` but nothing changed | Environment variables are read at startup. Restart the dev server. |

## More documentation

- `design.md`: colours, components, motion and mobile rules.
- `knowledge.md`: decisions and working agreements.
- `AGENTS.md`: notes for coding agents (this Next.js version has breaking changes; read `node_modules/next/dist/docs/` before changing framework code).
