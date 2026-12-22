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
- **Quick wins**: share card for LinkedIn/WhatsApp, visitor stats (ready for your Analytics ID), auto-publish + PR previews (ready for 2 GitHub secrets), testimonials section, "open to work" badge toggle.

## 📝 Still on your list

| To do | How |
|---|---|
| Put your **new resume** link on the site (it still points to the old Drive file) | Upload the PDF to Google Drive → *Share → Anyone with the link* → copy the link → `npm run admin` → **Profile** → ✎ → *Resume link* |
| Add **descriptions / credential links** to the 5 new awards & certifications | `npm run admin` → **Awards** / **Certifications** → ✎ |
| **Request indexing** in Google (it said "quota exceeded" the first time) | [Setup step 3, part 4](setup/3-google-and-bing.md#part-4-ask-google-to-read-the-page). Try again any day. |
| Add the site to **Bing** | [Setup step 3, part 5](setup/3-google-and-bing.md#part-5-bing-also-covers-duckduckgo-and-yahoo) |
| Add the site link to **LinkedIn, GitHub, Naukri** | [Setup step 3, last section](setup/3-google-and-bing.md#things-that-really-help-you-show-up-for-your-name) |
| **Merge** the `feature/portfolio-revamp` branch into `main` on GitHub | GitHub → your repo → *Compare & pull request* → **Merge** |
| Turn on **visitor stats** (create the free Analytics ID) | [Setup step 4](setup/4-visitor-stats.md) |
| Turn on **auto-publish** (2 GitHub secrets) | [Setup step 5](setup/5-auto-publish.md) |
| Add **testimonials** (e.g. LinkedIn recommendations, with permission) | `npm run admin` → **Testimonials** → ＋ Add |
| *(Optional)* Decide on Instagram/Facebook links and the hidden BSNL/Eschool internships | `npm run admin` → Profile → Social links / Experience → 👁 |
| *(Optional)* Try to recover the old `hempreetsingh123@gmail.com` account | If it works, the old site can redirect to the new one |

## 💡 Ideas for later

- **Project detail pages**: a page per project with screenshots and an architecture diagram (great for interviews and Google).
- **Blog**: short posts on Java, Kafka, Quarkus, Spring AI. The best long-term way to rank for your name.
- **Online admin**: edit content from your phone, with Google sign-in.
- Show your **latest GitHub repos** automatically.
- **Printable resume page** generated from the same content.
- **Spam shield** for the contact form (Firebase App Check, free).

## 📚 Notes: why things are done this way

- **Contact form:** Formspree's free plan has only 50 messages/month. **Web3Forms** gives 250/month free, and messages are saved in Firestore too, so nothing is lost if it runs out. Sending email from Firebase itself needs the paid Blaze plan.
- **Images live in the code** (`src/assets/images`): Firebase Storage now requires the paid Blaze plan.
- **Old site** `hempreet-singh.web.app` belongs to the lost account and can't be changed or removed. The new site is the official one (it's the canonical address in the page metadata).
