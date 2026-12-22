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

## 📝 Still on your list

| To do | How |
|---|---|
| Add **descriptions / credential links** to the 5 awards & certifications that have none | `npm run admin` → **Awards** / **Certifications** → ✎ |
| Add **testimonials** (LinkedIn recommendations, with permission) | LinkedIn → **Recommendations → Received** → copy → `npm run admin` → **Testimonials** → ＋ Add |
| **Merge** `feature/portfolio-revamp` into `main` on GitHub | GitHub → your repo → **Pull requests → New** → base `main` ← compare `feature/portfolio-revamp` → **Create** → **Merge** |
| *(Optional)* Decide on Instagram/Facebook links and the hidden BSNL/Eschool internships | `npm run admin` → Profile → Social links / Experience → 👁 |
| *(Optional)* Try to recover the old `hempreetsingh123@gmail.com` account | If it works, the old site can redirect to the new one |

## 💡 Ideas for later

- **"Ask my portfolio" AI chat**: answers questions from your content (free via Gemini free tier + a free Cloudflare Worker proxy).
- **Blog**: short posts on Java, Kafka, Quarkus, Spring AI.
- **Printable resume page** generated from the same content.
- **Book a 15-min chat** (free Cal.com link), **live GitHub section**, **verified certification badges**.
- **Online admin** (Google sign-in), **auto-publish** from GitHub (removed for now), **spam shield** (App Check).

## 📚 Notes: why things are done this way

- **Contact form:** Formspree's free plan has only 50 messages/month. **Web3Forms** gives 250/month free, and messages are saved in Firestore too, so nothing is lost if it runs out. Sending email from Firebase itself needs the paid Blaze plan.
- **Images live in the code** (`src/assets/images`): Firebase Storage now requires the paid Blaze plan.
- **Old site** `hempreet-singh.web.app` belongs to the lost account and can't be changed or removed. The new site is the official one (it's the canonical address in the page metadata).
