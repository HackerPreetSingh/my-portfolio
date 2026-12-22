# First-time setup

Use this when you are setting the portfolio up **from scratch**:

- a **new laptop**, or
- a **fresh download** of the code from GitHub, or
- a **brand-new Firebase project** (for example if you ever lose access to the account again).

Do the steps **in order**. Each one links to a separate guide with baby steps. Tick them off as you go.

**Time needed:** about 30–45 minutes, mostly waiting for things to install.

---

## The checklist

| # | Step | Guide | Time |
|---|---|---|---|
| 1 | Install the tools, get the code, add your private settings, log in to Firebase, publish once | [setup/1-computer-and-project.md](setup/1-computer-and-project.md) | 20 min |
| 2 | Put the Firebase **private key** on your computer (lets the admin tool save content) and fill Firestore with your content | [setup/2-firebase-private-key.md](setup/2-firebase-private-key.md) | 5 min |
| 3 | Tell **Google and Bing** about the site so people can find it | [setup/3-google-and-bing.md](setup/3-google-and-bing.md) | 10 min + a few days' wait |
| 4 | *(Optional)* **Visitor stats**: see who visits and what they click | [setup/4-visitor-stats.md](setup/4-visitor-stats.md) | 5 min |
| 5 | *(Optional)* **Auto-publish**: merging on GitHub publishes the site; pull requests get preview links | [setup/5-auto-publish.md](setup/5-auto-publish.md) | 10 min |

When steps 1–3 are done, you're live (4 and 5 are nice extras). From then on you only need the two commands below. The [README](../README.md) is the everyday guide.

> **Same Firebase project, just a new laptop?** In step 1 skip part B (creating a project). In step 2 you can reuse your existing key file if you still have it. Skip steps 3–5 completely: they're stored online (Google, Analytics, GitHub) and already done.

---

## The 2 commands you'll use afterwards

| Command | What it opens |
|---|---|
| `npm run menu` | A menu for **running, saving (git) and publishing** the website. Press one key to pick an option. |
| `npm run admin` | A page in your browser for **changing the website's content**: text, jobs, projects, skills, awards, and messages people sent you. |

### The menu (`npm run menu`)

Press the key shown; no need to press Enter.

| Key | Name | What it does, in plain words | When to use it |
|---|---|---|---|
| **1** | Run locally | Opens the site on your own computer at <http://localhost:4200>. Press `Ctrl + C` to stop. | When changing the design or code |
| **2** | Production build | Builds the final website files without publishing them. | To check everything builds |
| **3** | Commit & push | Saves your changes in git and uploads them to GitHub. It asks for a short message. | To back up your work |
| **4** | Deploy website | Builds the site and **publishes it live**. | After code or design changes |
| **5** | Deploy Firestore rules | Publishes the database security rules (`firestore.rules`). | First setup, or if you changed that file |
| **6** | **Full release** ⭐ | Does everything: check content → build → save to GitHub → publish site and rules → tell Bing. | **The usual "publish everything" button** |
| **7** | Preview deploy | Publishes to a **temporary secret link** (7 days); the real site is untouched. | To check something on your phone first |
| **8** | Pull content | Copies content **from Firestore into the code** (`src/content/`). | Only if you edited content in the Firebase website |
| **9** | Push content | Copies content **from the code into Firestore** (makes Firestore match exactly). | First setup, or if you edited `src/content/` by hand |
| **a** | Content admin | Same as `npm run admin`. | To edit content |
| **g** | Google Search Console | Adds Google's verification tag and publishes. | Once, in step 3 |
| **c** | Share card | Re-creates the link-preview image (LinkedIn/WhatsApp) from your profile. | After changing name, headline, photo or current job |
| **i** | Ping Bing | Tells Bing "my site changed". (Option 4/6 already does it.) | Rarely |
| **s** | Status | Shows unsaved git changes and when the site was last published. | Anytime |
| **o** | Open live site | Opens your website in the browser. | Anytime |
| **q** | Quit | Closes the menu. | |

### The content admin (`npm run admin`)

A private page that only runs on **your** computer and opens in your browser automatically.

| Button | What it does |
|---|---|
| **＋ Add** | Add a new job, project, skill, … |
| **✎** | Edit an item → **Save & publish** |
| **↑ ↓** | Change the order on the website |
| **👁 / 🙈** | Show or hide an item without deleting it |
| **🗑** | Delete an item |
| **Inbox** | Read contact-form messages |

- **Saving makes it live immediately.** It saves to Firestore *and* to `src/content/` at the same time.
- **Images** you upload are saved into the code, so they need a publish (menu **6**) to appear.
- A yellow **"Out of sync"** banner = Firestore and the code differ. Click the button for the side with your newest changes.
- Stop it with `Ctrl + C` in the terminal.

---

## How it all fits together (plain language)

```
   You ──(npm run admin)──► Firestore (online database) ──► Website shows it instantly
                     └────► src/content/*.json (copy in the code) ──► built into the site when you publish
```

- **Firebase Hosting** serves the website for free. **Firestore** is the free online database holding the content.
- **Web3Forms** emails you contact-form messages for free; every message is also kept in the admin **Inbox**.
- **Google Search Console** and **Bing Webmaster Tools** help people find you when they search your name.
- Your secrets (Firebase settings, the Web3Forms key, the private key) **never go to GitHub**.

Done with setup? The everyday guide is the [README](../README.md).
