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

| Item | Why |
|---|---|
| **Service-account key** (one-time, 1 minute): open the [Service accounts page](https://console.firebase.google.com/project/singh-hempreet/settings/serviceaccounts/adminsdk) → *Generate new private key* → save it as `~/.config/portfolio/service-account.json` (never inside the repo) | Lets the content admin (`npm run admin`) and *Push content* write to Firestore |
| Deploy (menu **6** full release, or **4** + **5**) | Publishes the new content and the updated Firestore rules (adds read access to `meta`) |
| First run of `npm run admin` → click **Push repo → Firestore** | Replaces the old data still in Firestore (24 old skills, old about text) with the new content |
| Google Search Console: follow [docs/SEARCH_CONSOLE.md](SEARCH_CONSOLE.md) (menu **g** does the code part) | Gets you indexed by Google |
| Web3Forms access key → `web3formsAccessKey` in `src/environments/environment*.ts` | Email notification for contact messages (they are always saved and visible in the admin **Inbox** anyway) |
| Add the site URL to LinkedIn, GitHub profile + repos, Naukri | Inbound links: the strongest signal for a name search |
| Try to recover `hempreetsingh123@gmail.com` | If recovered, 301-redirect the old site to the new one |

## Content to verify 👤

Content was rebuilt from the Dec 2026 resume and the **HackerPreetSingh** GitHub account. LinkedIn could not be read (login wall), and Naukri needs a login too.

- **Projects** now show the resume projects plus *Gurbani Sagar* and *Nitnem Tracker* from GitHub. The old `HackpreetSingh` projects were removed. `GurbaniVoiceSearch` (template README) and `exam-notifier` (no README) were left out.
- **BSNL and Eschool internships** are kept but hidden (`visible: false`). The resume skips them. Flip them in the admin if you want them back.
- **Education** now lists the degree first. 10th and 12th are still shown below it.
- **Resume button** still points to the old Google Drive file. Upload the new PDF and paste its link in the admin (Profile → Resume link).
- **Email / phone** are not shown on the site on purpose (spam). Add your email in Profile if you want it.
- **New awards/certifications** have no descriptions or credential links yet. Add them in the admin.
- Instagram/Facebook links are still shown. Hide them in Profile → Social links if you prefer.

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

**Day to day: `npm run admin`** (or menu **a**). A local web page lists every section; add, edit, hide, reorder or delete items, upload images, and read contact-form messages (Inbox). Each save writes to Firestore (live instantly) **and** `src/content/*.json` (the copy bundled into the site), so both always match. Commit + deploy occasionally so search engines see the latest content.

- A content **version** (`src/content/meta.json` ↔ Firestore `meta/content`) decides which side is newer. The site only uses live Firestore data when it is at least as new as the bundled copy, so a fresh deploy is never overridden by stale data.
- Edited in the Firebase console instead? Run menu **8 Pull content** before deploying. Edited the JSON by hand? Menu **9 Push content**.
- Deploys from the menu check that Firestore and the repo copy match and warn you if not.
- Each item: `id` (document id), `displayOrder`, optional `visible: false`. Sections with no visible items disappear along with their nav link.
- Images live in `src/assets/images/…` (Cloud Storage needs the paid Blaze plan). Uploads in the admin are saved there; deploy to publish them.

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
- **2026-12-22**: Content rebuilt from the resume and GitHub (HackerPreetSingh); generated project covers; content versioning; **content admin** (`npm run admin`, end-to-end tested against the Firestore emulator); Search Console guide + menu helper; IndexNow (Bing) ping on every deploy.
