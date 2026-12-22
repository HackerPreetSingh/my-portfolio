# Handover prompt: Hempreet Singh portfolio

Paste everything below the line into a new Claude Code chat opened in `/Users/hempreetsingh/projects/MyPortfolio`.

---

I'm continuing work on my portfolio website from a previous chat. Read this whole brief, run the quick state checks at the end, then do tasks 1 → 2 → 3 in order.

## The project (current state)

- **Live:** https://singh-hempreet.web.app (Firebase project `singh-hempreet`, free **Spark** plan).
- **Repo:** `github.com/HackerPreetSingh/my-portfolio`. **All work is on branch `feature/portfolio-revamp`** (pushed). `main` is behind; I will merge it myself. Never commit to `main`.
- **Stack:** Angular 20.3 (standalone, zoneless, signals), static prerendering (`@angular/ssr`, `outputMode: static`), router with pages `/`, `/api`, `/work/:id`, `/projects/:id` (case studies). Plain CSS design system in `src/styles.css` (dark/light themes, animated circular theme switch). No Bootstrap/jQuery/AngularFire.
- **Content:** `src/content/*.json` (bundled snapshot) + Firestore (live). Version stamp `src/content/meta.json` ↔ Firestore `meta/content` decides which side is newer. Firestore is read via a tiny REST client (`src/app/core/firestore-rest.ts`). Writes go only through the Admin SDK in scripts (service-account key at `~/.config/portfolio/service-account.json`).
- **Key features already built:**
  - Sections: hero, about, impact counters, experience timeline, projects, skills, education, awards and certifications, testimonials (8 LinkedIn recommendations, 7 visible), contact form (saved to Firestore `messages` + emailed via Web3Forms).
  - `/api` "Hempreet as a Service" docs page + generated JSON API (`scripts/build-api.mjs`, runs as `prebuild`).
  - ⌘K command palette + terminal (`src/app/command/`).
  - Case-study pages with interactive SVG architecture diagrams (`src/app/shared/diagram/`, data in experience/projects `architecture` field).
  - Share card `public/og-image.jpg` (`npm run og-image`).
  - Google Analytics GA4 `G-C8M29WEERE`.
  - Search Console verified, Bing set up, IndexNow ping on deploy.
- **Tools:**
  - `npm run menu`: one-key release menu (`scripts/portfolio.sh`).
  - `npm run admin`: local content admin UI (`scripts/admin/`), edits Firestore + `src/content` together, plus Inbox and uploads.
  - `npm run content:pull` / `content:push` (`--check` mode guards deploys).
  - `npm run test:ci` (Karma, ChromeHeadless, 22 tests).
- **Docs:** `README.md` (everyday guide), `docs/FIRST-TIME-SETUP.md` + `docs/setup/1..4-*.md`, `docs/ROADMAP.md`. Keep them updated in plain, simple language whenever features change.

## Hard rules / my preferences

- **Everything must stay free.** Firebase Spark only (no Cloud Functions, no Cloud Storage, which need Blaze); free tiers only. If something isn't free, research free alternatives first.
- **Visual quality matters more than micro-optimisation.** I disliked "cheaper" visual substitutes. Keep the look premium and professional.
- Work on `feature/portfolio-revamp`.
- **After a batch is done and verified:**
  1. Sync Firestore if content changed (`node scripts/content-push.mjs`, then `node scripts/content-pull.mjs --check`).
  2. `npm run build` (also regenerates API + sitemap).
  3. `CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:ci`.
  4. Commit (with `Co-Authored-By` trailer) and `git push origin feature/portfolio-revamp`.
  5. `firebase deploy --only hosting --project singh-hempreet` (add `firestore:rules` if `firestore.rules` changed).
  6. `node scripts/indexnow.mjs`.
  7. Verify the live site with curl.
- **Never commit** `src/environments/environment*.ts` (git-ignored; holds the Firebase config, the Web3Forms key and the GA ID) or the service-account key. `public/api/` is generated and ignored.
- **Never use `git checkout`/`restore` on `src/content` to undo test changes.** Back the files up and copy them back instead, so uncommitted content is never lost.
- **Browser verification:** use `playwright-core` (dev dependency) with system Chrome (`executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`).
  - Serve the build with `firebase serve --only hosting --port 5055 --host 127.0.0.1 --project singh-hempreet`. Python's http.server is very slow on this Mac.
  - In tests, stub `googletagmanager.com` and abort `google-analytics.com` so no analytics hits are sent.
- I use **Safari on a Mac**. Explain results in simple language and tell me clearly what is pending.

## Tasks

### 1. Revert the "lag fix": ✅ DONE (commit after `ba44f70`)
Already done in the previous chat: hero, analytics and content-refresh files restored exactly to commit `0fb9c60` (original morphing ring/photo with blur + hue-rotate, no off-screen pause, analytics on page load, plain `update()` refresh). Released and live. Do not re-apply those "performance" changes.

### 2. Visual-quality upgrade (approved: do all of it)
Richer, high-quality graphics that stay professional. Keep effects GPU-friendly where it costs nothing visually, and respect `prefers-reduced-motion`.
1. **Real tech logos** (free Simple Icons, CC0) on skills and tech chips (Java, Spring, Quarkus, Kafka, AWS, GCP, Kubernetes, Docker…). Ideally inline SVG, no runtime CDN dependency.
2. **Better project covers:**
   - device-frame screenshots of the live sites (`https://jeet-car-bazar.vercel.app`, `https://gurbani-voice-searcher.web.app`), captured with Playwright and saved into `src/assets/images/projects/`;
   - polished covers built from each project's architecture for backend projects.
3. **Premium cards:** cursor-following spotlight, glowing gradient borders on featured items, slight 3D tilt on project cards.
4. **Hero depth:** aurora-style gradient background with fine grain, the photo subtly following the mouse (parallax), a shimmer on the name. Keep the restored morphing photo.
5. **Section atmosphere:** soft gradient lighting per section and subtle textured dividers instead of flat backgrounds.
6. **Experience timeline** line that fills as you scroll.
7. **A distinctive free heading font** (e.g. Sora or Space Grotesk via Google Fonts) paired with Inter.

Verify in both themes, on desktop and mobile, with screenshots. Check there's no horizontal overflow and no console errors, then release.

### 3. Suggest the next features
After 1 and 2, give me a short prioritised list of free features we can add next, with effort and value. Candidates already discussed (not yet built):
- "Ask my portfolio" AI chat (Gemini free tier + free Cloudflare Worker proxy; mention the free-tier data caveat);
- a blog (Markdown, prerendered, RSS);
- a printable `/resume` page generated from content;
- "Book a 15-min chat" (free Cal.com);
- a live GitHub section;
- verified certification badges;
- an online admin with Google sign-in;
- auto-publish via GitHub Actions (I removed it earlier; only re-add if I ask);
- PWA install, accent-colour picker, a "How this site is built" page, an accessibility/Lighthouse pass.

Add fresh ideas too. Ask me which to build.

## Still pending on my side (just remind me)
- Add descriptions / credential links to the 5 awards & certifications that have none (`npm run admin`).
- Merge `feature/portfolio-revamp` into `main` on GitHub.
- Optional: keep or hide the Instagram/Facebook links; show the hidden BSNL/Eschool internships; recover the old `hempreetsingh123@gmail.com` account (the old site `hempreet-singh.web.app` lives there).

## Quick state checks to run first
```bash
cd /Users/hempreetsingh/projects/MyPortfolio
git status -sb && git log --oneline -6
node scripts/content-pull.mjs --check
npm run build 2>&1 | tail -5
```
