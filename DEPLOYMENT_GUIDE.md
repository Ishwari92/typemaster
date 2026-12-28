# Deployment guide

How to put TypeMaster online, let Google find it, and see who visits. Follow the sections in order. Text in `<ANGLE BRACKETS>` is yours to fill in.

Nothing here has been done for you yet: the site is not published, not verified with Google, and analytics is off until you add an ID.

**Time to allow:** about 30 minutes for sections 1, 2, 4 and 5. A custom domain can take up to a day or two to start working, and Google can take days or weeks to list new pages.

## 1. GitHub

1. Sign in at [github.com](https://github.com) and create a new repository. Leave it **empty**: no README, .gitignore or license.
2. In a terminal, in the project folder, make sure `main` has the version you want to publish:

   ```
   git checkout main
   git log --oneline -3
   ```

3. Connect the repository and push:

   ```
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPOSITORY>.git
   git push -u origin main
   ```

   A window opens for you to sign in to GitHub the first time.

Each push runs the tests on GitHub (the **Actions** tab). `.env` files, `node_modules` and builds are ignored by Git. Check with `git status` before each commit that nothing unexpected is listed.

## 2. Netlify

1. Sign in at [app.netlify.com](https://app.netlify.com) with your GitHub account.
2. Choose **Add new project > Import an existing project > GitHub**, then pick the repository.
3. Netlify reads its settings from `netlify.toml`, so leave the build fields as they are:

   | Setting | Value |
   | --- | --- |
   | Branch to deploy | `main` |
   | Base directory | empty |
   | Build command | `npm run build` |
   | Publish directory | `apps/web/dist` |

   The publish directory is `apps/web/dist`, not `dist`, because the app is in `apps/web`.

4. Choose **Deploy**. After a minute or two you get an address like `https://<YOUR-SITE>.netlify.app`. You can change the name under **Project configuration**.

From now on every push to `main` publishes automatically. HTTPS is on from the start, and Netlify sends plain HTTP visitors to it. Each release uses part of the monthly allowance on Netlify's free plan, so push finished work rather than every small step.

**Addresses and refreshing.** Every page is its own file, and the build writes a rule for each one, so refreshing `/statistics` or opening `/learn/...` directly works. There is deliberately no "send everything to index.html" rule: it would answer wrong addresses with "200 OK", which Google reports as soft 404 errors. Unknown addresses get a real 404 page.

**Check after the first release:** open the site, take a test, refresh on `/statistics`, open `/no-such-page` (should say "Page not found"), and open `/sitemap.xml` (should list your address, not localhost).

## 3. Custom domain (optional, recommended)

Decide this early. Moving to a new address after Google has listed the old one costs time.

1. Buy a domain from any registrar.
2. In Netlify: **Domain management > Add a domain**, and enter `<YOUR-DOMAIN>`.
3. Follow the instructions Netlify shows: either switch the domain to Netlify's name servers, or add the DNS records it lists at your registrar.
4. Set the version you want people to see (with or without `www`) as the **primary domain**.
5. Wait until Netlify shows the HTTPS certificate as active.
6. Go to **Deploys > Trigger deploy > Deploy project**. The build picks up the new address for canonical links and the sitemap by itself.

## 4. Google Analytics 4

### Create the ID

1. Sign in at [analytics.google.com](https://analytics.google.com) and create an account and a property.
2. Add a **Web** data stream with your site's address. Leave **Enhanced measurement** on, including **Page changes based on browser history events** under Page views > advanced settings. That setting counts moves between pages. The site sends no page views of its own, so none are counted twice.
3. Copy the **Measurement ID**. It looks like `G-XXXXXXXXXX`.
4. In Netlify, add an environment variable named `VITE_GA_MEASUREMENT_ID` with that value (see section 8).
5. Trigger a new deploy. The ID is built into the site, so a change needs a new release.

### Check that it works

1. Open the site in a private window. A notice asks about analytics.
2. Choose **Accept**, then take a test.
3. In Google Analytics, open **Reports > Realtime**. You should see yourself and the events within a minute or so. Ad blockers often block Google Analytics, so turn yours off for this check.

### Events

| Event | When | Details sent |
| --- | --- | --- |
| `typing_test_started` | First key of a test | test type |
| `typing_test_completed` | A test is finished | `wpm`, `accuracy`, `duration_seconds`, test type |
| `typing_test_restarted` | Restart during a test or on the result | `restarted_from`, test type |
| `typing_mode_selected` | Another mode is chosen | `test_mode` |
| `typing_duration_selected` | Another time is chosen | `duration_seconds` |
| `typing_result_shared` | A result is shared or copied | `method` |
| `theme_changed` | The visitor changes the theme | `theme` |

"Test type" is `test_mode`, `test_language` and, for timed and word tests, `test_amount` and `difficulty`. There is no `user_registered` event because the site has no registration yet. Add it together with accounts.

To see the details in reports, register them once under **Admin > Custom definitions**, all with scope **Event**:

- Custom dimensions: `test_mode`, `test_amount`, `test_language`, `difficulty`, `restarted_from`, `theme`
- Custom metrics: `wpm`, `accuracy`, `duration_seconds`

They fill from that moment on, not backwards.

### Consent and privacy

- Nothing is loaded from Google before a visitor accepts. Those who decline, or whose browser sends a Global Privacy Control signal, are not counted, so **real visitor numbers are higher than the reports show**.
- Visitors can change their mind on the `/privacy` page.
- Typed text, custom text and missed keys are never sent. Advertising features are off.
- The privacy page describes what the site does. Add your name or business and a way to contact you, and check the rules that apply where you and your visitors are.

## 5. Google Search Console

1. Open [search.google.com/search-console](https://search.google.com/search-console) and sign in.
2. Choose **Add property**. Pick one type:

   **Domain** (needs your own domain): covers every version of the address.
   1. Enter `<YOUR-DOMAIN>`.
   2. Copy the `TXT` record Google shows.
   3. Add it where your domain's DNS is managed (Netlify or your registrar).
   4. Choose **Verify**. It can take a few hours before Google sees the record.

   **URL prefix** (works with a `netlify.app` address):
   1. Enter `https://<YOUR-ADDRESS>/`.
   2. Choose **HTML tag** and copy only the value inside `content="..."`.
   3. In Netlify, set `GOOGLE_SITE_VERIFICATION` to that value and trigger a new deploy.
   4. Choose **Verify**.

   For Google's **HTML file** method instead, put the file in `apps/web/public/`, push, then verify.

3. Keep the tag, file or record in place. Removing it ends the verification.

### Look at a single page

Paste its full address into the search bar at the top. **Test live URL** shows whether Google can read it, and **Request indexing** asks for a visit. Do this for the home page and a few important pages. There is a daily limit, and repeating it doesn't speed things up.

### Watch indexing

- **Pages** lists what is in Google and why the rest is not. `/test`, `/statistics`, `/leaderboard` and `/level` appear as "Excluded by 'noindex' tag" if Google finds them. That is intended: they show only the visitor's own data or repeat another page.
- **Performance** shows the searches people used, with clicks and average position.
- **Core Web Vitals** shows real loading speeds once there are enough visitors.

## 6. Sitemap

1. In Search Console, open **Sitemaps**.
2. Enter `sitemap.xml` and choose **Submit**.
3. The status should turn to **Success**. If it says it couldn't fetch, open the address yourself, then try again a day later.

The sitemap is rebuilt with each release and lists every page meant for search. `robots.txt` allows all crawlers and points to it. You only need to submit once.

## 7. SEO checklist

Built in:

- [x] A unique title, description and canonical address for each page
- [x] Complete text in the HTML, without needing JavaScript
- [x] One main heading per page, breadcrumbs and links between related pages
- [x] Structured data: WebSite and WebApplication, BreadcrumbList, Article
- [x] Preview image and tags for sharing
- [x] Sitemap, robots.txt, and a real 404 page

Yours to do:

- [ ] Choose the final address before submitting anything to Google
- [ ] Verify the site and submit the sitemap
- [ ] Set `published` in `apps/web/src/site/pages.js` to the real release date
- [ ] Read the articles and add your own experience. Personal, first-hand advice is hard to copy
- [ ] Test the home page and one article in the [Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Test the live address in [PageSpeed Insights](https://pagespeed.web.dev)
- [ ] Share the site where people who type a lot will find it useful

No one can promise a position in Google. "Typing speed test" is dominated by long-established sites, so expect longer searches, such as "coding typing test" or a question an article answers, to bring visitors first.

## 8. Environment variables

In Netlify: **Project configuration > Environment variables**. Trigger a new deploy after each change.

| Variable | Needed | Example | Notes |
| --- | --- | --- | --- |
| `VITE_GA_MEASUREMENT_ID` | For analytics | `G-XXXXXXXXXX` | Without it there is no analytics and no consent notice |
| `GOOGLE_SITE_VERIFICATION` | For the HTML tag method | `<VALUE-FROM-GOOGLE>` | Not needed with DNS |
| `SITE_URL` | Not on Netlify | `https://<YOUR-DOMAIN>` | Only to override the address Netlify provides |

All three are visible in the published site, which is normal for these values. Never put a password or a secret key in a variable that starts with `VITE_`.

For local builds, copy `.env.example` to `.env`.

## 9. Watching your visitors

In Google Analytics, under **Reports** (menu names change now and then):

| Question | Where |
| --- | --- |
| Who is here now? | Realtime |
| How many visitors and sessions? | Acquisition > Traffic acquisition. "Active users" are unique visitors |
| New or returning? | Retention |
| Where do they come from? | Acquisition > Traffic acquisition |
| Which countries and cities? | User attributes > Demographic details |
| Phone or computer, which browser? | Tech > Tech details. Switch the first column to device category or browser |
| Which pages are popular? | Engagement > Pages and screens |
| How long do they stay? | "Average engagement time" in the same reports |
| How do they use the test? | Engagement > Events |

Standard reports take a day or two to fill. Use Realtime before that.

Look once a week at three things: visitors, finished tests compared with started ones, and the searches in Search Console. Netlify's own site analytics, a paid extra, counts requests on the server and so includes visitors who declined.

## If something goes wrong

- **A release fails:** open it under **Deploys** and read the end of the log. `npm run build` on your computer shows most problems.
- **A release breaks the site:** under **Deploys**, open the last good one and choose **Publish deploy**.
- **Visitors see an old version:** the app works offline, so returning visitors get a notice to update. A normal reload after closing all tabs also does it.
- **Sitemap or canonical links show localhost:** the build did not get an address. On Netlify, check that `SITE_URL` is not set to something else.
