# Portfolio Roadmap

Live site: **https://singh-hempreet.web.app** (Firebase project `singh-hempreet`).
The old site `hempreet-singh.web.app` lives in the lost `…123` account and is frozen at the 14 Sep 2024 deploy.

**Ground rule: everything stays free.** Firebase stays on the free Spark plan. No Cloud Functions or Cloud Storage, because both need the Blaze billing plan. No paid SaaS tiers.

Tasks are ordered by effort (least effort and fewest tokens first).
Status: ⬜ pending · 🟨 in progress · ✅ done · 👤 needs you

---

## Engineering tasks (in order)

| # | Task | Effort | Status |
|---|------|--------|--------|
| 1 | **Release menu script**: one-key terminal menu for serve / build / commit & push / deploy / preview / content sync | Low | ✅ |
| 2 | **SEO foundations**: real `<title>` + description, canonical, Open Graph/Twitter tags, JSON-LD `Person`, real `robots.txt` + `sitemap.xml`, SVG favicon, remove `user-scalable=no` | Low | ✅ |
| 3 | **Firestore security rules in repo**: public read of content only, create-only validated `messages`, everything else denied; deployable with `firebase deploy` | Low | ✅ |
| 4 | **Free contact form**: every message is saved to Firestore (free, never lost), plus an optional email notification via Web3Forms (free, 250/month). Inline success/error state, honeypot spam trap | Low–Med | ✅ |
| 5 | **Content data layer**: tiny Firestore REST client (drops the heavy Firebase SDK), bundled content snapshot (instant render and offline fallback), removal of the 7-day stale cache, `content:pull` / `content:push` sync scripts, typed models and content for Experience, Projects, Awards and Certifications | Medium | ✅ |
| 6 | **Redesign**: new design system, animated light/dark toggle, fully responsive, every section rebuilt as data-driven `@for` grids/timelines (fixes every "breaks when I add more data" issue), sticky nav with scroll-spy, mobile menu, scroll reveal, unused libs removed (Bootstrap, jQuery, videogular, Material, the 7 MB video), images compressed | High | ✅ |
| 7 | **Prerender (static SSG)**: HTML ships with your real content so Google/Bing index it reliably | Medium (needs 6) | ✅ |

> Task 7 is cheaper than task 6 but comes after it: prerendering needs the browser-only code (Bootstrap JS, the video player, `localStorage` cache) that task 6 removes.

## Your actions (all free) 👤

| Item | Why | When |
|---|---|---|
| Web3Forms access key: enter your email at https://web3forms.com, copy the key into `web3formsAccessKey` in `src/environments/environment*.ts` | Email notification for contact messages. Without it, messages are still saved in Firestore → `messages` | After task 4 |
| *(Optional)* Firebase service-account key: Console → Project settings → Service accounts → Generate new private key → save as `~/.config/portfolio/service-account.json` (outside the repo) | Only needed for `content:push` (repo JSON → Firestore). Editing in the Firebase console works without it | After task 5 |
| Deploy Firestore rules + hosting (menu option) | Rules are not live until deployed | After tasks 3–6 |
| Google Search Console: add `https://singh-hempreet.web.app/` as a URL-prefix property and verify (meta tag → send me the code, or drop the `googleXXXX.html` file into `public/`), then submit `sitemap.xml` and click "Request indexing" | Gets you indexed | After task 2 is deployed |
| Bing Webmaster Tools: "Import from Google Search Console" | Covers Bing, DuckDuckGo, Yahoo | After GSC |
| Put the site URL on: LinkedIn (Contact info + Featured), GitHub profile "Website" field + profile README, each repo's "Website" field, resume PDF | Inbound links from your own profiles are the strongest signal for a name search | Any time |
| Try to recover `hempreetsingh123@gmail.com` (Google account recovery) | If recovered, the old site can 301-redirect to the new one and pass its ranking on | Any time |
| Review content flagged below | Some data was missing or wrong in the old code | After task 5 |

## Content to verify 👤

- **Infosys**: start date and whether it is still your current job. The old site said "(1+ years)". It is seeded as `2021-10 → present`.
- **Certification links**: all 3 certifications (and award #2) pointed at the same Drive file. Certification links are left empty until you give the right ones.
- **Hero tagline / headline**: written from your skills and experience text, so edit to taste.
- **About text** has a typo ("enculcate" → "inculcate"), left as-is in your Firestore data.
- Instagram/Facebook links are kept. Consider whether you want personal profiles on a professional site.
- **GitHub accounts**: your project repos (and the site's GitHub link) are on `HackpreetSingh`, while this repo pushes to `HackerPreetSingh`. Both are listed in the structured data; tell me which one is your main profile.
- **Experience bullets** were lightly edited for grammar (meaning unchanged). Wiley/Eschool have no company URL; add one if you like.
- **Scrum certification issuer** is set to CertiProf (the Scrum Foundation Professional Certificate issuer); please confirm.
- **Education order**: shown by `displayOrder` (10th first). Graduation-first usually reads better for experienced engineers; just swap the numbers.
- **Email on the site**: left empty on purpose (`profile.email`). Fill it in if you want a public email link in Contact.
- **Hero roles** (typewriter text): `roles` in `profile.json`.

## Later (enhancements, after the above)

- Project case-study pages (`/projects/:slug`)
- Blog / writing section (Markdown, prerendered), the strongest long-term SEO lever
- Resume hosted on the site (generated from the same content)
- Free analytics (GA4 / Firebase Analytics), resume-download & contact tracking
- GitHub Actions: auto-deploy on push to `main` + preview URLs on PRs (free for public repos / free minutes)
- Small `/admin` page behind Firebase Auth (Spark-free) to edit content without the console
- Firebase App Check (reCAPTCHA v3, free) to protect Firestore from abuse
- Pinned GitHub repos via the GitHub API, testimonials, "open to work" badge, custom 404
- Optional free custom subdomain (for example via the is-a.dev project); check that it is still offered before relying on it

## Research notes (free options)

- **Contact form**: Formspree free is 50/month. Web3Forms free is 250/month (no card, stops at the limit, never bills). EmailJS free is 200/month. Firebase "Trigger Email" extension / Cloud Functions require Blaze, so they are excluded. Chosen: Firestore (always) + Web3Forms (notification).
- **Images**: Cloud Storage for Firebase now requires Blaze, so images stay in the repo and are served by Hosting (free: 10 GB stored, 360 MB/day transfer).
- **Firestore (Spark)**: 50k reads / 20k writes per day free. A visit costs ~40 document reads, about 1,000+ visits/day.

## How content works now

- Every section reads from `src/content/*.json` (bundled) and is then refreshed live from Firestore.
- **Edit in the Firebase console** → visible on the site immediately. Run menu → **8 Pull content** before a deploy so the bundled copy (what search engines see) matches.
- **Or edit the JSON files** → menu → **9 Push content** (needs the service-account key, see above).
- New collections (`experience`, `projects`, `awards`, `certifications`) exist only in the JSON until you push once. The site still shows them from the bundled copy.
- Each item: `id` (doc id), `displayOrder` (sorting), optional `visible: false` (hide without deleting). Sections with no items disappear along with their nav link.
- Images stay in `src/assets/images/…` (Cloud Storage needs Blaze); reference them by path, e.g. `assets/images/projects/x.jpg`.

## Changelog

- **2026-12-21**: Tasks 1–6 done on branch `feature/portfolio-revamp`:
  - release menu (`npm run menu`)
  - SEO metadata, robots, sitemap, favicon
  - `firestore.rules`: compiled and checked against the local emulator (valid message create ✔, bad email / extra field / reading messages / writing content all denied ✔); **not deployed yet**
  - free contact form (Firestore + optional Web3Forms)
  - Firestore REST data layer + content snapshots + pull/push scripts
  - full redesign: zoneless standalone Angular, animated circular light/dark switch, responsive, data-driven sections
  - removed Bootstrap/jQuery/videogular/Material/AngularFire and the 7 MB video; images 2.9 MB → 1.3 MB
  - initial JS 1.03 MB → 248 kB (≈67 kB over the network)
  - 10 unit tests (`npm run test:ci`)
- **2026-12-21**: Task 7 done: static prerendering (`outputMode: static`). `index.html` now ships with the full content plus hydration (verified: no console or hydration errors). Angular framework packages aligned on 20.3.36.
