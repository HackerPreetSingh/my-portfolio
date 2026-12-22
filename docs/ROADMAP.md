# Roadmap

What's done, what's still on your list, and ideas for later.
**Rule for everything: it must stay free** (Firebase Spark plan, free tiers only).

---

## ✅ Done (Dec 2026)

- **New design**: dark/light theme with an animated switch, works on phones, tablets and desktops.
- **All content is editable**: jobs, projects, skills, education, awards and certifications come from data, not code. Adding more never breaks the layout.
- **Content admin** (`npm run admin`): edit everything in the browser; saves to Firestore and the code together.
- **Release menu** (`npm run menu`): run, save, publish, preview and sync with one key.
- **Contact form works**: messages are saved (admin Inbox) and emailed through Web3Forms.
- **Security rules** published: visitors can only read content and send messages.
- **Search engines**: page title and description, social previews, structured data, sitemap, real 404 pages, pre-rendered content.
  Verified in Google Search Console, sitemap submitted, Bing pinged automatically on every publish.
- **Content updated** from the Dec 2026 resume and the HackerPreetSingh GitHub account.
- **Faster site**: page code 1 MB → under 300 KB, images 2.9 MB → 1.3 MB, the 7 MB video removed; unused files cleaned out (publish size 2.2 MB → 1.1 MB).
- **Quick wins**: share card for LinkedIn/WhatsApp, visitor stats (Google Analytics, live), testimonials section, "open to work" badge toggle.
- **Developer touches**: "by the numbers" impact counters, **Hempreet as a Service** (`/api` docs + real JSON API), **⌘K command palette** and a **terminal** (`help`, `ls`, `cat`, `curl`, `sudo hire hempreet`).
- **Case studies with architecture diagrams** for every job and project (`/work/…`, `/projects/…`), editable in the admin.
- **Visual upgrade**: Sora headings, real tech logos (Simple Icons), screenshot covers for live projects and architecture-drawn covers for the rest, mouse spotlight and tilt on cards, glowing borders on featured items, aurora + grain + parallax + name shimmer in the hero, soft lighting and dotted dividers per section, and an experience line that fills as you scroll. Checked in Chrome and Safari's engine, dark and light, desktop and phone.
- **Getting found**: Google indexing requested, Bing set up, site linked from LinkedIn, GitHub and Naukri. New resume link on the site.

- **Code merged into `main`** (Dec 2026): the redesign branch `feature/portfolio-revamp` is now part of `main`, and the live site is published from `main`.

## ✔️ Decided (nothing left to do)

| Topic | Decision |
|---|---|
| Descriptions / credential links for the 5 awards & certifications without them | **Skipped on purpose.** They show fine without. You can still add them any time: `npm run admin` → **Awards** / **Certifications** → ✎ |
| Instagram and Facebook links | **Kept** on the site |
| BSNL and Eschool internships | **Kept hidden** (they stay in the admin with 🙈, so you can show them again with one click) |
| Old account `hempreetsingh123@gmail.com` and the old site `hempreet-singh.web.app` | **Not recovering it.** The old site stays as it is; the new site is the official one |

## 📝 Still on your list

Nothing right now. 🎉
Optional, whenever you like: add more **testimonials** (LinkedIn → **Recommendations → Received** → copy → `npm run admin` → **Testimonials** → ＋ Add).

## 💡 Ideas for later (all free)

Ranked by how useful they are for the effort. Pick any and ask for it.

| # | Idea | What it gives you | Effort |
|---|---|---|---|
| 1 | **Printable resume page** (`/resume`) + automatic PDF | A resume that always matches the site | ½ day |
| 2 | **Share card per case study** | Each `/work/…` and `/projects/…` link gets its own LinkedIn/WhatsApp preview | Small |
| 3 | **Accessibility & speed check** (Lighthouse) | Better for everyone, and for Google | Small |
| 4 | **"How this site is built" page** | Shows your skills using your own architecture diagram | Small |
| 5 | **Book a 15-min chat** (free Cal.com) | Recruiters can book a call in one click | Very small |
| 6 | **Live GitHub section** | Your latest repos, refreshed on every publish | Small |
| 7 | **"Ask my portfolio" AI chat** (Gemini free tier + free Cloudflare Worker) | Visitors ask questions about you. Note: Google's free tier may use what's typed to improve its products, so the chat shows a short notice | Medium |
| 8 | **Blog** (Markdown, RSS) | Posts on Java, Kafka, Quarkus, Spring AI; helps Google find you | Medium + writing |
| 9 | **Spam shield** for the contact form | Blocks bots (hidden trap field + free hCaptcha) | Small |
| 10 | **Online admin** with Google sign-in | Edit content from any device | Medium–large |
| 11 | Verified certificate badges, install-as-app (PWA), accent-colour picker | Small extras | Small each |

**Auto-publish from GitHub** was removed on purpose; it only comes back if you ask.

## 📚 Notes: why things are done this way

- **Contact form:** Formspree's free plan has only 50 messages/month. **Web3Forms** gives 250/month free, and messages are saved in Firestore too, so nothing is lost if it runs out. Sending email from Firebase itself needs the paid Blaze plan.
- **Images live in the code** (`src/assets/images`): Firebase Storage now requires the paid Blaze plan.
- **Old site** `hempreet-singh.web.app` belongs to the lost account and can't be changed or removed. We decided not to try recovering that account. The new site is the official one (it's the canonical address in the page metadata), so Google treats the new site as the real one.
- **Logos:** the free Simple Icons set no longer has some brands (AWS, DynamoDB, Harness, IBM MQ…) because those companies asked for removal, so those get a plain neutral icon instead of a copied logo.
