# Setup step 3: Google and Bing (getting found)

[← Back to the checklist](../FIRST-TIME-SETUP.md)

**Why:** search engines don't automatically know about a new website. **Google Search Console** is
Google's free page where you prove the site is yours and tell Google *"please read it"*.
Bing has a similar one. Doing this once makes your site appear when people search your name.

**Time:** about 10 minutes, then Google needs a few days to two weeks.

> Already done for `singh-hempreet.web.app` (Dec 2026). Only redo this for a **new site address**.

---

## Part 1: Add the site to Google

1. Open <https://search.google.com/search-console> and sign in with your Google account.
2. Click **Add property** (top-left box → **+ Add property**).
3. Choose the **right-hand box, "URL prefix"**, type `https://singh-hempreet.web.app/` and click **Continue**.
   *(Not the left "Domain" box: that one needs settings you can't change on `web.app` addresses.)*

## Part 2: Prove it's yours

Google shows a box of verification methods.

1. ⚠️ It opens on **"HTML file"** (recommended). **Ignore that one.**
   Scroll down to **Other verification methods** → click **HTML tag** to open it → click **Copy**.
   You've copied something like: `<meta name="google-site-verification" content="AbC123…" />`
2. **Keep that browser tab open.** In the terminal:
   ```bash
   npm run menu
   ```
   Press **g** → paste what you copied (`Cmd + V`) → Enter.
3. It asks *"Deploy the website now?"* → type **y** → Enter.
   (If it says content is out of sync, type **y** again.) Wait for **"Deployed"**.
4. Back in Google, click the **Verify** button **inside the HTML tag section**.
   ✅ *"Ownership verified"*.

> ❌ **"Ownership verification failed… HTML file… wrong content"**? You clicked the Verify button for
> the *HTML file* method. Click **OK**, open **HTML tag** again, and use **its** Verify button.

## Part 3: Give Google your sitemap

A sitemap is a small list of your pages (`sitemap.xml`; it already exists).

1. Left menu → **Sitemaps**.
2. Under *Add a new sitemap* type `sitemap.xml` → **Submit**.

> 🟠 **Status "Couldn't fetch"** right after submitting is **normal** for a new site. It really means
> *"not read yet"*: look at the **Last read** column, which is empty. It usually turns **Success**
> within a few days. Don't keep resubmitting.

## Part 4: Ask Google to read the page

1. In the search bar at the top, paste `https://singh-hempreet.web.app/` → Enter.
2. Click **Request indexing**. Wait a minute.

> 🟠 **"Quota exceeded"** on a brand-new property is **common and harmless**. Just try again tomorrow.
> It's only a nudge; the sitemap (Part 3) already does the job.

## Part 5: Bing (also covers DuckDuckGo and Yahoo)

1. Open <https://www.bing.com/webmasters> and sign in (the same Google account works).
2. Choose **Import from Google Search Console** → allow access → pick your site → **Import**.

That's it. Bing is also pinged automatically every time you publish with menu **4** or **6**
(that's "IndexNow", a free instant-notification service).

---

## Things that really help you show up for your name

Search engines trust a site more when **other well-known pages link to it**. Add
`https://singh-hempreet.web.app` to:

- **LinkedIn** → your profile → *Edit intro* → **Website**, and as a **Featured** link
- **GitHub** → your profile → **Edit profile → Website**, plus each important repo (⚙️ next to *About* → **Website**)
- **Naukri** profile, your **resume** PDF, and any blog posts you write

## Checking progress later

- Search Console → **Pages**: shows if your page is *Indexed*.
- Search Console → **Performance**: shows which searches (e.g. "Hempreet Singh") found you.
- Or search Google for `site:singh-hempreet.web.app`. If your site shows, you're indexed.

[← Back to the checklist](../FIRST-TIME-SETUP.md)
