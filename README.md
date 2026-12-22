# Hempreet Singh: Portfolio

My personal portfolio website. **Live at <https://singh-hempreet.web.app>**

Everything here is **free**: Firebase's free "Spark" plan, plus free Web3Forms, Google Search Console and Bing.

---

## 👉 Setting this up for the first time?

New laptop, fresh download of the code, or a brand-new Firebase project?
**Follow [docs/FIRST-TIME-SETUP.md](docs/FIRST-TIME-SETUP.md)** step by step, then come back here.

Already set up? Carry on below.

---

## The 2 commands you need

Open the project folder in the terminal (VS Code → *Terminal → New Terminal*) and type one of these:

| Command | What it opens |
|---|---|
| `npm run menu` | A menu for **running, saving (git) and publishing** the website. Press one key to pick an option. |
| `npm run admin` | A page in your browser for **changing the website's content**: text, jobs, projects, skills, awards, and messages people sent you. |

That's honestly all you need day to day.

---

## The menu (`npm run menu`)

Press the key shown; no need to press Enter.

| Key | Name | What it does, in plain words | When to use it |
|---|---|---|---|
| **1** | Run locally | Opens the site on your own computer at <http://localhost:4200>. Changes to the code show up instantly. Press `Ctrl + C` to stop. | When changing the design or code |
| **2** | Production build | Builds the final website files (into `dist/`) without publishing them. | To check that everything builds |
| **3** | Commit & push | Saves your changes in git and uploads them to GitHub. It asks you for a short message. | To back up your work |
| **4** | Deploy website | Builds the site and **publishes it live**. | After code or design changes |
| **5** | Deploy Firestore rules | Publishes the security rules (`firestore.rules`) that decide who can read or write your data. | Only if you changed that file |
| **6** | **Full release** ⭐ | Does everything: check content → build → save to GitHub → publish site and rules → tell Bing. | **The usual "publish everything" button** |
| **7** | Preview deploy | Publishes to a **temporary secret link** (valid 7 days); the real site is untouched. | To check something on your phone first |
| **8** | Pull content | Copies content **from Firestore into the code** (`src/content/`). | Only if you edited content directly in the Firebase website |
| **9** | Push content | Copies content **from the code into Firestore** (makes Firestore match exactly). | Only if you edited the files in `src/content/` by hand |
| **a** | Content admin | Same as `npm run admin` (see below). | To edit content |
| **g** | Google Search Console | Adds Google's verification tag to the site and publishes it. | One time only, see [setup step 3](docs/setup/3-google-and-bing.md) |
| **c** | Share card | Re-creates the preview image people see when your link is shared on LinkedIn/WhatsApp (`public/og-image.jpg`), using your current name, headline, photo and job. | After changing those, then publish (**6**) |
| **i** | Ping Bing | Tells Bing "my site changed, please look again". (Option 4/6 already does this.) | Rarely |
| **s** | Status | Shows unsaved git changes and when the site was last published. | Anytime |
| **o** | Open live site | Opens your website in the browser. | Anytime |
| **q** | Quit | Closes the menu. | |

> Before publishing, options 4 and 6 check that Firestore and the code hold the same content. If they don't, the menu warns you and tells you which option fixes it.

### Where the code lives (git branches, in plain words)

- **`main`** is the version of the code that is **live on the website**. Publishing should always happen from `main`.
- For a bigger change, it's safest to work on a **separate copy** (a "branch"), then merge it into `main` when you're happy:
  1. `git switch -c feature/my-change` (makes the copy and moves you onto it)
  2. Work as usual, save with menu **3** (it uploads the branch to GitHub)
  3. When done: `git switch main` → `git merge feature/my-change` → `git push origin main`
  4. Publish with menu **6** while on `main`
- Small changes (a typo, a colour) can be done straight on `main` and published with menu **6**.
- Menu **s** (status) shows which branch you're on.

---

## The content admin (`npm run admin`)

A private page that only runs on **your** computer. It opens automatically in your browser.

**Left side:** the sections of the website: Profile, Experience, Projects, Skills, Education, Awards, Certifications, Testimonials, and **Inbox** (messages from the contact form).

**What you can do:**

| Button | What it does |
|---|---|
| **＋ Add** | Add a new job, project, skill, … |
| **✎** | Edit an item. Fill in the form → **Save & publish**. |
| **↑ ↓** | Move an item up or down (the order on the website). |
| **👁 / 🙈** | Show or hide an item on the website **without deleting it**. |
| **🗑** | Delete an item. |
| **Inbox** | Read contact-form messages; click the email address to reply. |

**Good to know:**

- **Saving makes it live immediately.** No need to publish the site for text changes.
- Every save goes to **two places at once**: Firestore (the online database the website reads) and the files in `src/content/` (a copy kept inside the code). That keeps them identical.
- **Uploading an image** saves it into the code (`src/assets/images/…`). Images need a **publish** to appear: menu **6** (or **4**). Firebase's image storage isn't free anymore, so images live with the code.
- Once in a while, run **menu → 6** so the copy inside the code is saved to GitHub and Google sees the newest content.
- A yellow **"Out of sync"** banner means Firestore and the code differ. It shows two buttons; pick the side that has your latest changes (usually it tells you which).
- Stop the admin with `Ctrl + C` in the terminal.

---

## How the website works (plain language)

```
   You ──(npm run admin)──► Firestore (online database) ──► Website shows it instantly
                     └────► src/content/*.json (copy in the code) ──► built into the site when you publish
```

- **The website** is built with Angular. Publishing turns it into plain files that **Firebase Hosting** serves for free.
- **All text** (about me, jobs, projects, skills, …) lives in **Firestore** and in `src/content/*.json`. The site loads instantly from the copy inside it, then checks Firestore for anything newer.
- **A "version" stamp** (`src/content/meta.json`) records which copy is newest, so an old copy can never overwrite new content.
- **Contact form:** every message is saved in Firestore (read it in the admin **Inbox**) and also emailed to you through **Web3Forms** (free, 250 emails/month).
- **Security rules** (`firestore.rules`): anyone can *read* the portfolio content. Visitors can only *create* contact messages. Nobody can change anything from a browser. Only you can, through the admin tool with your private key.
- **Google & Bing:** the page ships with your content already inside (pre-rendered), plus a sitemap, so search engines can read it easily.
- **Visitor stats:** Google Analytics (free) loads after the page is ready, only on the live site, and only once you add your ID ([step 4](docs/setup/4-visitor-stats.md)).
- **Share card:** `public/og-image.jpg` is the picture LinkedIn/WhatsApp show for your link.
- **Case studies:** every job (`/work/<id>`) and project (`/projects/<id>`) has its own page: the challenge, an interactive architecture diagram (hover/tap a box; dots show requests flowing), what I did, results and tech stack. Pages are prerendered for Google; new items added in the admin get a page immediately, and a fully prerendered one after the next publish.
- **Look and feel:** headings use the free **Sora** font (Google Fonts) with **Inter** for text. The hero has a slowly moving aurora, fine grain, a shimmer on your name, and the photo gently follows the mouse. Cards light up where the mouse is, project cards tilt slightly, and featured projects plus your current job get a glowing animated border. The experience line fills in as you scroll. All motion switches off for visitors who ask their device for reduced motion.
- **Technology logos** (Java, Spring, Kafka, Kubernetes…) come from the free **Simple Icons** set (CC0), copied into the code so nothing loads from outside. Matching rules live in `src/app/shared/tech/tech-rules.ts`. A few brands (AWS, DynamoDB, Harness, IBM MQ…) asked Simple Icons to remove their logos, so they get a neutral line icon instead.
- **Project covers:** a project with a live site gets a screenshot cover (browser window + phone), made by `npm run project-shots`. A project without one shows a cover drawn from its own architecture diagram, with its tech logos.
- **Developer extras:**
  - **`/api`** is "Hempreet as a Service", a docs page for a real JSON API of your profile (`/api/v1/profile`, `/skills`, …). The JSON is generated from `src/content` on every build (`scripts/build-api.mjs`), so publish (**6**) after content changes to refresh it.
  - **⌘K / Ctrl K** (or `/`) opens a search & command palette. **`** (backtick) opens a terminal with `help`, `ls`, `cat`, `curl`, `sudo hire hempreet`…

---

## "How do I…?"

| I want to… | Do this |
|---|---|
| Change my about text / headline / photo / resume link | `npm run admin` → **Profile** → ✎ |
| Add a new job | `npm run admin` → **Experience** → ＋ Add. Leave *End date* empty for your current job. |
| Add a project | `npm run admin` → **Projects** → ＋ Add. No screenshot? Leave the image empty and a cover is drawn from its architecture diagram. |
| Make a screenshot cover for a project with a live site | `npm run project-shots` (all projects with a *Live URL*) or `npm run project-shots -- <project-id>`. It saves `src/assets/images/projects/<id>.jpg` and fills in the image path; then `npm run content:push` and publish (menu **6**). Re-run it when the live site changes. |
| Show a logo for a new technology | Add a line to `src/app/shared/tech/tech-rules.ts` (find the name on [simpleicons.org](https://simpleicons.org), e.g. `['quarkus', 'si:quarkus']`), then `npm run tech-icons` |
| Add a skill | `npm run admin` → **Skills** → ＋ Add. Type a category (pick an existing one to group it). |
| Hide something temporarily | `npm run admin` → 🙈 on that item |
| Add a testimonial / LinkedIn recommendation | LinkedIn → your profile → **Recommendations → Received** → copy the text → `npm run admin` → **Testimonials** → ＋ Add (paste quote, name, role, their LinkedIn URL). The section appears as soon as there's one. LinkedIn has no way to import these automatically. |
| Edit a case study (challenge, results) | `npm run admin` → **Experience** or **Projects** → ✎ → *Challenge* and *Results* |
| Edit an architecture diagram | Same form → *Architecture diagram (JSON)*. Boxes: `{"id","label","sub","kind","x","y","note"}` (x/y = column/row). Arrows: `{"from","to","label","dashed"}`. Moving dots: `"flows": [{"path": ["a","b","c"], "label": "…"}]`. Kinds: user, client, service, gateway, queue, db, external, ai, infra, observability, legacy. Copy an existing diagram as a starting point. Invalid JSON is rejected with a message. |
| Change the "by the numbers" counters | `npm run admin` → **Profile** → ✎ → *Impact numbers*, one per line: `200K+ \| order updates per month` |
| Show the "Open to opportunities" badge | `npm run admin` → **Profile** → ✎ → tick *Show "Open to opportunities" badge* |
| Update the link-preview image | `npm run menu` → **c**, then **6** |
| See how many people visit | [Google Analytics](https://analytics.google.com) → Reports → Realtime / Engagement. Setup: [step 4](docs/setup/4-visitor-stats.md) |
| Read messages people sent | `npm run admin` → **Inbox** |
| Change the design or code | `npm run menu` → **1** to see changes live → then **6** to publish |
| Publish everything | `npm run menu` → **6** |
| Try a change without touching the real site | `npm run menu` → **7**, then open the link it prints |
| Check if Google has found me | [Search Console](https://search.google.com/search-console) → **Pages** / **Performance** |

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Admin says **"Service-account key missing"** | The private key isn't in place. Follow [setup step 2](docs/setup/2-firebase-private-key.md). |
| Menu says **"Firebase CLI is not logged in"** | Type `firebase login` and sign in with **hempreetsingh001@gmail.com**. |
| Menu says **content is out of sync** | Follow what it says: **9** if you edited the files by hand, **8** if you edited in the Firebase website. |
| An edit in the admin doesn't show on the site | Hard-refresh the page (`Cmd + Shift + R`). New **images** need a publish (menu **6**). |
| Build fails after pulling new code | Run `npm install`, then try again. |
| Something else | Run `npm run menu` → **s** (status) and look at the last messages in the terminal. |

---

## Where things are

| Path | What's inside |
|---|---|
| `src/content/` | All website text as JSON files (kept in sync by the admin) |
| `src/assets/images/` | Photos, company logos, project screenshots |
| `src/app/sections/` | One folder per website section (hero, about, impact, experience, …) |
| `src/app/pages/` | Pages: home (`/`), the API docs (`/api`) and case studies (`/work/…`, `/projects/…`) |
| `src/app/shared/diagram/` | The architecture-diagram renderer (SVG) |
| `src/app/shared/tech/` | Technology logos: matching rules + the generated logo file |
| `src/app/shared/project-cover/` | The drawn project covers (from the architecture diagram) |
| `src/app/command/` | Command palette and terminal (commands live in `terminal-commands.ts`) |
| `src/app/core/` | Behind-the-scenes code: loading content, theme switching, contact form |
| `src/styles.css` | Colours, fonts and shared styles (dark and light theme) |
| `src/index.html` | Page title, Google/social-media info, Search Console tag |
| `src/environments/` | Your private settings (Firebase config, Web3Forms key). **Not on GitHub.** |
| `public/` | Files served as-is: `robots.txt`, `sitemap.xml`, favicon, 404 page, Bing key |
| `scripts/` | The menu, the admin tool, content sync, the share-card, API, project-cover and logo generators |
| `firestore.rules` | Database security rules |
| `docs/` | These guides, plus the [roadmap](docs/ROADMAP.md) |

---

## All the npm commands

| Command | What it does |
|---|---|
| `npm run menu` | The menu (above) |
| `npm run admin` | The content admin (above) |
| `npm start` | Run the site locally (same as menu **1**) |
| `npm run build` | Build the site (same as menu **2**) |
| `npm run content:pull` | Firestore → `src/content` (same as menu **8**) |
| `npm run content:push` | `src/content` → Firestore (same as menu **9**) |
| `npm run og-image` | Re-create the share card (same as menu **c**) |
| `npm run project-shots` | Screenshot covers for projects with a live site |
| `npm run tech-icons` | Copy the logos named in `tech-rules.ts` from Simple Icons into the code |
| `npm test` / `npm run test:ci` | Run the automated tests (in a visible browser / headless) |

## Free limits, for peace of mind

| Service | Free limit | Your usage |
|---|---|---|
| Firebase Hosting | 10 GB stored, 360 MB/day traffic | Tiny |
| Firestore | 50,000 reads & 20,000 writes per day | ~40 reads per visitor |
| Web3Forms (email) | 250 messages/month | Messages are still saved in the Inbox if it runs out |
| Search Console, Bing, IndexNow | Free | |
| Google Analytics | Free | |
