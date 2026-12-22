# Setup step 4: Visitor stats (Google Analytics, free)

[← Back to the checklist](../FIRST-TIME-SETUP.md)

**Why:** see how many people visit your portfolio, which countries they come from, and what they
click: **Resume**, **Contact**, project links, your socials.

The site is already wired for it. It only needs an ID from Google (looks like `G-ABC123XYZ`).
Until you add one, analytics stays off. It also never runs on your own computer (menu **1**),
so your testing isn't counted, and it loads only after the page has finished loading, so the site stays fast.

**Time:** about 5 minutes.

---

## 1. Create the Analytics property

1. Open <https://analytics.google.com> and sign in with your Google account.
2. Click **Start measuring** (or *Admin ⚙️ → Create → Account* if you've used Analytics before).
3. **Account name:** `Hempreet Singh` → keep the checkboxes → **Next**.
4. **Property name:** `Portfolio` · **Time zone:** India · **Currency:** Indian rupee → **Next**.
5. Business details: pick anything sensible (e.g. *Small*), then for objectives pick **"Understand web and app traffic"** → **Create** → accept the terms.
6. **Choose a platform:** **Web**.
7. **Website URL:** `singh-hempreet.web.app` (https is already selected) · **Stream name:** `Portfolio` →
   leave **Enhanced measurement** ON → **Create stream** (or *Create & continue*).
8. Google may now show **"Set up a Google tag"** with code starting `<script … gtm.js?id=GTM-…`.
   **Don't paste that code anywhere.** Click the **X** (top-left) to close it.
9. Get the ID: **Admin ⚙️** (bottom-left) → *Data collection and modification* → **Data streams** →
   click **Portfolio** → copy the **Measurement ID** (top right), like `G-ABC123XYZ`.

> **Two kinds of ID, both work:**
> - `G-…` (**Measurement ID**, recommended): page views **and** all click events (resume, projects, …).
> - `GTM-…` (the **Tag Manager** ID from the "Set up a Google tag" screen): page views work; the click
>   events only reach Analytics if you also set them up inside Tag Manager. If you used the GTM ID,
>   switching to the `G-` ID later is a one-line change.

## 2. Put the ID in your settings

1. In VS Code open `src/environments/environment.prod.ts`.
2. Find `gaMeasurementId: ''` and paste the ID (just the ID, not the script) between the quotes:
   ```ts
   gaMeasurementId: 'G-ABC123XYZ',
   ```
3. Save. **Don't** put it in `environment.ts`; that file is for local testing.
4. Publish: `npm run menu` → **6**.
5. If you set up auto-publish ([step 5](5-auto-publish.md)), also update the `ENVIRONMENT_PROD_TS`
   secret on GitHub with the new file contents.

## 3. Check it works

1. Open your live site on your phone (not on the laptop where you're logged in to everything).
2. In Analytics → **Reports → Realtime**, you should appear as **1 user** within a minute.

> Google's **"Test installation" / "Retest"** button sometimes says *not found* even when everything works:
> it can check before the site has loaded the tag, or before a fresh publish reaches it. Trust **Realtime**
> instead. If Realtime shows you, it works. (An ad blocker on your phone/browser will hide your own visit.)

## What gets counted

| Event | When |
|---|---|
| `page_view`, `scroll`, outbound clicks | Automatically (Enhanced measurement) |
| `resume_click` | Someone opens your resume (header or hero button) |
| `project_link` | Someone opens a project's code or live demo (label = project id) |
| `social_click` | Someone clicks LinkedIn / GitHub / … in the hero |
| `cta_click` | "View my work" or "Contact" buttons |
| `theme_toggle` | Someone switches dark/light mode |
| `generate_lead` | Someone successfully sends the contact form |

Find these in Analytics → **Reports → Engagement → Events** (they can take up to 24 hours to show there).

**Optional:** in Analytics *Admin → Search Console links → Link*, connect your Search Console property to see
Google searches and visits in one place.

[← Back to the checklist](../FIRST-TIME-SETUP.md)
