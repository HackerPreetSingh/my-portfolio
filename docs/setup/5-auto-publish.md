# Setup step 5: Auto-publish from GitHub (free)

[← Back to the checklist](../FIRST-TIME-SETUP.md)

**What you get:**

- **Merge into `main` → the website publishes itself.** No laptop or menu needed.
- **Open a pull request → you get a private preview link** (posted as a comment on the PR, valid 7 days).
  The live site is untouched until you merge.

This uses **GitHub Actions**, which is free for public repositories. The workflow files are already in
`.github/workflows/`. They just need two "secrets" (private values GitHub stores safely). Until both
exist, the workflows simply skip themselves and nothing breaks.

**Time:** about 10 minutes, once.

---

## Secret 1: permission to publish (Firebase does it for you)

1. In the terminal, inside the project folder:
   ```bash
   firebase init hosting:github
   ```
2. A browser opens: **sign in to GitHub** and click **Authorize**.
3. Back in the terminal it asks *"For which GitHub repository…"* → type
   `HackerPreetSingh/my-portfolio` → Enter.
   It now creates a special publish-only account and uploads it to GitHub as the secret
   **`FIREBASE_SERVICE_ACCOUNT_SINGH_HEMPREET`**. ✅
4. It asks a few more questions. Answer like this:

   | Question | Answer |
   |---|---|
   | *Set up the workflow to run a build script before every deploy?* | **N** |
   | *GitHub workflow file for PR previews exists. Overwrite?* | **N** ⚠️ |
   | *Set up automatic deployment to your site's live channel when a PR is merged?* | **N** (it already exists) |

   ⚠️ Saying **No** keeps the workflows written for this project. They know how to add your private
   settings and tell Bing after publishing.
5. Optional cleanup it suggests: revoke the "Firebase CLI" GitHub app at the link it prints.
   The secret keeps working.

## Secret 2: your private settings

GitHub needs a copy of `src/environments/environment.prod.ts` to build the site.

1. In VS Code open `src/environments/environment.prod.ts` → select all (`Cmd + A`) → copy (`Cmd + C`).
2. On GitHub open your repo → **Settings** → left menu **Secrets and variables → Actions** →
   **New repository secret**.
3. **Name:** `ENVIRONMENT_PROD_TS` (exactly). **Secret:** paste (`Cmd + V`) → **Add secret**.

> Changed that file later (e.g. added your Analytics ID)? Repeat these steps and click **Update** on the
> existing secret.

## Try it

1. GitHub → your repo → **Actions** tab → **Publish website** → **Run workflow** → **Run workflow**.
2. Wait about 2 minutes for the green ✅, then open the site.

From now on:

- Work on a branch → open a pull request → check the **preview link** comment → **Merge** → live in about 2 minutes.
- Pushing straight to `main` also publishes.
- The menu (`npm run menu` → **4** / **6**) still works too, whenever you prefer the laptop.

> **Not covered by auto-publish:** Firestore rules (`firestore.rules`). They rarely change; publish them with
> menu **5** when they do. Content edits from `npm run admin` are live instantly and need no publish.

[← Back to the checklist](../FIRST-TIME-SETUP.md)
