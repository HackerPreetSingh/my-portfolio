# Setup step 2: Firebase private key

[← Back to the checklist](../FIRST-TIME-SETUP.md)

**Why:** the content admin (`npm run admin`) and *Push content* (menu **9**) need permission to change
your Firestore database. That permission is a small file called a **private key** (Firebase calls it a
"service account key"). It's free and you only need it once per computer.

> 🔒 **Treat this file like a password.** Never put it inside the project folder, never upload it to
> GitHub, never send it to anyone. If it ever leaks, delete it in the same Firebase page and make a new one.

---

## 1. Download the key

1. Open the Firebase console → your project → ⚙️ **Project settings** → **Service accounts** tab.
   Direct link for this project:
   <https://console.firebase.google.com/project/singh-hempreet/settings/serviceaccounts/adminsdk>
2. Click **Generate new private key** → **Generate key**.
3. Let it save to your **Downloads** folder (the default). **Don't pick another folder.**
   The file looks like `singh-hempreet-firebase-adminsdk-xxxxx-1234567890.json`.

> **Why not save it straight into the right folder?** macOS won't let a Save window create a folder
> whose name starts with a dot (it says *"folder name cannot start with a … reserved name"*).
> The next step does it from the terminal instead.

## 2. Move it into place

Copy this whole line into the terminal and press Enter:

```bash
mkdir -p ~/.config/portfolio && mv ~/Downloads/singh-hempreet-firebase-adminsdk-*.json ~/.config/portfolio/service-account.json && chmod 600 ~/.config/portfolio/service-account.json && echo "Key installed"
```

You should see **Key installed**. In plain words, that line:
creates a hidden folder `~/.config/portfolio` → moves the key there and renames it `service-account.json`
→ makes it readable only by you.

*(New Firebase project with a different ID? Replace `singh-hempreet` in that line with your project ID.)*

## 3. Check it works, and fill Firestore

1. Start the admin:
   ```bash
   npm run admin
   ```
   A browser page opens. If it still says **"Service-account key missing"**, repeat step 2.
2. **First time only:** you'll probably see a yellow **"Out of sync"** banner, because Firestore is empty or holds
   old content. Click **⬆ Push repo → Firestore** → **OK**.
   It turns green: *"Firestore and the repo copy are in sync."* ✅
3. Done. From now on edit content only through this admin page.
   Stop it with `Ctrl + C` in the terminal.

---

### Good to know

- The key works for **this project only**. If you create a new Firebase project, download a new key.
- Moving to a new laptop? Copy `~/.config/portfolio/service-account.json` over privately (e.g. AirDrop),
  or simply generate a fresh key with step 1.
- The admin runs **only on your computer** (address `127.0.0.1`) and uses a one-time secret link, so
  nobody else can use it.

**Next:** [Step 3: Google and Bing →](3-google-and-bing.md)
