# Setup step 1: Computer, code, settings, first publish

[← Back to the checklist](../FIRST-TIME-SETUP.md)

You'll do 6 small parts: **A** install tools → **B** *(only for a brand-new Firebase project)* →
**C** get the code → **D** private settings → **E** log in to Firebase → **F** run and publish.

> "Terminal" means the Terminal app, or VS Code → *Terminal → New Terminal*.
> Type each command exactly, then press **Enter**.

---

## A. Install the tools (once per computer)

1. **Node.js** (runs the project).
   Go to <https://nodejs.org> → download the **LTS** version → open the file → click through the installer.
   Check it worked, in the terminal:
   ```bash
   node --version
   ```
   You should see a number like `v22.x.x`.

2. **Git** (saves versions of your code). On a Mac, type:
   ```bash
   git --version
   ```
   If a window pops up asking to install "command line developer tools", click **Install** and wait.

3. **Firebase CLI** (publishes the site):
   ```bash
   npm install -g firebase-tools
   ```
   Check: `firebase --version` shows a number.

4. **VS Code** (editor, optional but handy): <https://code.visualstudio.com>.

---

## B. Only if you need a brand-new Firebase project

Skip this part if the project `singh-hempreet` still exists in your Firebase account.

1. Open <https://console.firebase.google.com> → **Create a project** → give it a name → you can turn
   Google Analytics **off** → **Create project**.
2. **Database:** left menu → *Build* → **Firestore Database** → **Create database** →
   pick a location close to you (e.g. `asia-south1 (Mumbai)`) → choose **Start in production mode** → **Create**.
3. **Web app:** click the ⚙️ gear (top-left) → **Project settings** → scroll to *Your apps* → click the
   **`</>`** (web) icon → give it a nickname → **Register app**. Keep this page open: part D needs the
   `firebaseConfig` values shown here.
4. **Tell the code about the new project.** Your project ID is shown in *Project settings*
   (e.g. `my-new-portfolio`). In VS Code press `Cmd + Shift + F`, search for `singh-hempreet`, and replace
   it with your new project ID in these files:
   `.firebaserc`, `src/index.html`, `public/sitemap.xml`, `public/robots.txt`,
   `scripts/indexnow.mjs`, `scripts/portfolio.sh`.
   Your new site address will be `https://<project-id>.web.app`.

> Staying on the Spark (free) plan is fine; nothing here needs a paid plan.

---

## C. Get the code (once per computer)

1. Pick where to keep it, e.g. a `projects` folder:
   ```bash
   mkdir -p ~/projects && cd ~/projects
   ```
2. Download it from GitHub:
   ```bash
   git clone https://github.com/HackerPreetSingh/my-portfolio.git MyPortfolio
   cd MyPortfolio
   ```
   This gives you the **`main`** branch, which is the code of the live website.
3. Install everything the project needs (takes 1–3 minutes):
   ```bash
   npm install
   ```

---

## D. Private settings (not on GitHub, on purpose)

The website needs two small settings files that are **kept off GitHub**:
`src/environments/environment.ts` and `src/environments/environment.prod.ts`.

1. Make both files from the example:
   ```bash
   cp src/environments/environment.example.ts src/environments/environment.ts
   cp src/environments/environment.example.ts src/environments/environment.prod.ts
   ```
2. **Firebase settings.** In the Firebase console → ⚙️ **Project settings** → *Your apps* → your web app →
   *SDK setup and configuration* → **Config**. Copy each value (`apiKey`, `authDomain`, `projectId`,
   `storageBucket`, `messagingSenderId`, `appId`) into **both** files, replacing the `<…>` placeholders.
3. In `environment.prod.ts` only, change `production: false` to `production: true`.
4. **Contact-form emails (Web3Forms, free):**
   1. Open <https://web3forms.com> → enter your email (e.g. hempreetsingh001@gmail.com) → **Create Access Key**.
   2. Open your inbox → copy the **access key** from their email.
   3. Paste it between the quotes of `web3formsAccessKey: ''` in **both** files.
   *(No key? The form still works; messages just won't be emailed, only kept in the admin Inbox.)*

---

## E. Log in to Firebase (once per computer)

```bash
firebase login
```
A browser opens. Sign in with **hempreetsingh001@gmail.com** (the account that owns the project) and click **Allow**.

Check it picked the right project:
```bash
firebase projects:list
```
Your project (e.g. `singh-hempreet`) should be in the list.

---

## F. Run it, then publish once

1. Open the menu:
   ```bash
   npm run menu
   ```
2. Press **1** to run the site on your computer → open <http://localhost:4200>. Looks right?
   Press `Ctrl + C` to stop, then run `npm run menu` again.
3. Press **6** (**Full release**). It may say *"Content is out of sync. Deploy anyway?"*. On a new setup
   that's expected, so type **y** and press Enter. Step 2 of the checklist fixes it.
   This publishes the website **and** the database security rules.
4. When it says **"Deployed"**, press **o** to open the live site. 🎉

**Next:** [Step 2: Firebase private key →](2-firebase-private-key.md)
