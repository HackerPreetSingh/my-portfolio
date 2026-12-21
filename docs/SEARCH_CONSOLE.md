# Getting indexed by Google (Search Console, free)

Google Search Console is Google's free dashboard for site owners. It is the only reliable way to
tell Google "this site exists, here is its sitemap, please index it", and to see which searches
show your site. It needs your Google login, so these clicks are yours; everything else is automated.

Time: about 5 minutes, plus a few days for Google to index.

## 1. Add your site

1. Open <https://search.google.com/search-console> and sign in with your Google account.
2. Click **Add property** (top-left dropdown → "+ Add property").
3. Choose the right-hand box, **URL prefix**, and enter `https://singh-hempreet.web.app/` → **Continue**.
   *(The left "Domain" option needs DNS access, which `web.app` addresses do not give you.)*

## 2. Verify ownership (the menu does the code part)

1. The verification dialog opens on **HTML file** (recommended). **Don't use that one.** Scroll to
   **Other verification methods**, expand **HTML tag**, and click **Copy**.
   You get something like `<meta name="google-site-verification" content="AbC123…" />`.
2. **Leave that browser tab open.** In the terminal run `npm run menu`, press **g**, and paste the tag.
   The menu adds it to `src/index.html` and offers to deploy. Say **y**.
3. Back in Search Console, click the **Verify** button **inside the HTML tag section** (the dialog's
   main Verify button tests the HTML-file method and fails with "wrong content"). You should see
   "Ownership verified". Keep the tag in `index.html` afterwards; Google re-checks it periodically.

## 3. Submit the sitemap and request indexing

1. Left sidebar → **Sitemaps** → under "Add a new sitemap" type `sitemap.xml` → **Submit**.
2. Left sidebar → **URL inspection** → paste `https://singh-hempreet.web.app/` → Enter →
   **Request indexing**.

That's it. Google usually indexes a new site within a few days to two weeks. Later, **Performance**
shows which searches (e.g. "Hempreet Singh") brought people to the site.

## Bing, DuckDuckGo, Yahoo

Handled automatically: every website deploy from the menu pings **IndexNow**, Bing's free
instant-indexing API (key file in `public/`). For the Bing dashboard as well, open
<https://www.bing.com/webmasters> and choose **Import from Google Search Console** after step 2;
that takes one click.

## What moves you up for "Hempreet Singh"

Search engines rank a personal site mostly by **who links to it**. Add `https://singh-hempreet.web.app`
to:

- LinkedIn → *Edit intro → Website*, and as a **Featured** link
- GitHub (HackerPreetSingh) → profile **Website** field, profile README, and each repo's **Website** field
- Your resume PDF (already there), Naukri profile, and any dev.to / Medium / Hashnode posts
