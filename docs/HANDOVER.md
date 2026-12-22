# Handover prompt: Hempreet Singh portfolio

Paste everything below the line into a new Claude Code chat opened in `/Users/hempreetsingh/projects/MyPortfolio`.

---

I'm continuing work on my portfolio website from a previous chat. Read this whole brief, run the quick state checks at the end, then ask me which feature from the "Next features" list to build (or do what I ask in my message).

## The project (current state, Dec 2026)

- **Live:** https://singh-hempreet.web.app (Firebase project `singh-hempreet`, free **Spark** plan).
- **Repo:** `github.com/HackerPreetSingh/my-portfolio`. **`main` is the live code**: the old redesign branch `feature/portfolio-revamp` has been merged into it, and the site is published from `main`.
- **Stack:** Angular 20.3 (standalone, zoneless, signals), static prerendering (`@angular/ssr`, `outputMode: static`), router with pages `/`, `/api`, `/work/:id`, `/projects/:id` (case studies). Plain CSS design system in `src/styles.css` (dark/light themes, animated circular theme switch). Fonts: **Sora** (headings) + **Inter** (text) + JetBrains Mono. No Bootstrap/jQuery/AngularFire.
- **Content:** `src/content/*.json` (bundled snapshot) + Firestore (live). Version stamp `src/content/meta.json` ↔ Firestore `meta/content` decides which side is newer. Firestore is read via a tiny REST client (`src/app/core/firestore-rest.ts`). Writes go only through the Admin SDK in scripts (service-account key at `~/.config/portfolio/service-account.json`). No Firebase Storage (needs Blaze): images live in `src/assets/images/`.
- **Features already built:**
  - Sections: hero, about, impact counters, experience timeline, projects, skills, education, awards and certifications, testimonials (8 LinkedIn recommendations, 7 visible), contact form (saved to Firestore `messages` + emailed via Web3Forms).
  - `/api` "Hempreet as a Service" docs page + generated JSON API (`scripts/build-api.mjs`, runs as `prebuild`).
  - ⌘K command palette + terminal (`src/app/command/`).
  - Case-study pages with interactive SVG architecture diagrams (`src/app/shared/diagram/`, data in experience/projects `architecture` field).
  - **Visual upgrade (done):**
    - Tech logos from Simple Icons (CC0) in `src/app/shared/tech/`: rules in `tech-rules.ts`, logos generated into `tech-icons.generated.ts` by `npm run tech-icons`.
    - Project covers: live-site screenshots in a browser + phone frame (`npm run project-shots` → `src/assets/images/projects/<id>.jpg`) and architecture-drawn SVG covers for the rest (`src/app/shared/project-cover/`).
    - Card mouse spotlight + 3D tilt (`src/app/core/pointer-fx.ts`), glowing animated borders on featured projects and the current job.
    - Hero: aurora, grain, parallax, name shimmer.
    - Per-section lighting and dotted dividers.
    - Experience line that fills on scroll.
    - Scroll reveal uses `translate` (not `transform`) so hover transforms work.
  - Share card `public/og-image.jpg` (`npm run og-image`).
  - Google Analytics GA4 `G-C8M29WEERE`. Search Console verified, Bing set up, IndexNow ping on deploy.
- **Tools:**
  - `npm run menu`: one-key release menu (`scripts/portfolio.sh`).
  - `npm run admin`: local content admin UI (`scripts/admin/`), edits Firestore + `src/content` together, plus Inbox and uploads.
  - `npm run content:pull` / `content:push` (`--check` mode guards deploys).
  - `npm run test:ci` (Karma, ChromeHeadless, 28 tests).
- **Docs:** `README.md` (everyday guide), `docs/FIRST-TIME-SETUP.md` + `docs/setup/1..4-*.md`, `docs/ROADMAP.md`. Keep them updated in plain, simple language whenever features change.

## Decisions already made (don't bring these up again)

- Awards/certifications without descriptions or credential links: **leave them as they are.**
- Instagram and Facebook links: **keep.**
- BSNL and Eschool internships: **keep hidden** (`visible: false`).
- Old account `hempreetsingh123@gmail.com` / old site `hempreet-singh.web.app`: **not recovering.**
- Auto-publish via GitHub Actions: removed; only re-add if I ask.

## Hard rules / my preferences

- **Everything must stay free.** Firebase Spark only (no Cloud Functions, no Cloud Storage, which need Blaze); free tiers only. If something isn't free, research free alternatives first.
- **Visual quality matters more than micro-optimisation.** I disliked "cheaper" visual substitutes. Keep the look premium and professional. Respect `prefers-reduced-motion`.
- **Branches:** do new work on a new branch (`feature/<name>`), push it, then merge into `main` and release from `main` once it's verified. Don't push half-done work to `main`.
- **After a batch is done and verified:**
  1. Sync Firestore if content changed (`node scripts/content-push.mjs`, then `node scripts/content-pull.mjs --check`).
  2. `npm run build` (also regenerates API + sitemap).
  3. `CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:ci`.
  4. Commit (with `Co-Authored-By` trailer), push the branch, merge into `main`, `git push origin main`.
  5. From `main`: `firebase deploy --only hosting --project singh-hempreet` (add `firestore:rules` if `firestore.rules` changed).
  6. `node scripts/indexnow.mjs`.
  7. Verify the live site with curl.
- **Never commit** `src/environments/environment*.ts` (git-ignored; holds the Firebase config, the Web3Forms key and the GA ID) or the service-account key. `public/api/` is generated and ignored.
- **Never use `git checkout`/`restore` on `src/content` to undo test changes.** Back the files up and copy them back instead, so uncommitted content is never lost.
- **Browser verification:** use `playwright-core` (dev dependency).
  - Chrome: system Chrome (`executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`).
  - Safari's engine: Playwright WebKit, already downloaded (`webkit.launch()`).
  - Serve the build with `firebase serve --only hosting --port 5055 --host 127.0.0.1 --project singh-hempreet`. Python's http.server is very slow on this Mac.
  - In tests, stub `googletagmanager.com` and abort `google-analytics.com` so no analytics hits are sent.
  - Check both themes, desktop and mobile, no horizontal overflow, no console errors.
- The GitHub `gh` CLI is not installed; use plain git.
- I use **Safari on a Mac**. Explain results in simple language and tell me clearly what is pending.

## Next features (free; ask me which to build)

Ranked by value for effort (details in `docs/ROADMAP.md`):
1. Printable `/resume` page + automatic PDF.
2. Share card per case study.
3. Accessibility / Lighthouse pass.
4. "How this site is built" page.
5. Book a 15-min chat (Cal.com).
6. Live GitHub section.
7. "Ask my portfolio" AI chat (Gemini free tier + free Cloudflare Worker; mention the free-tier data caveat).
8. Blog (Markdown, prerendered, RSS).
9. Contact-form spam shield.
10. Online admin with Google sign-in.
11. Verified certificate badges, PWA install, accent-colour picker.

## Quick state checks to run first
```bash
cd /Users/hempreetsingh/projects/MyPortfolio
git status -sb && git log --oneline -6
node scripts/content-pull.mjs --check
npm run build 2>&1 | tail -5
```
