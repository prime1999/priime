# priime: a portfolio dressed as a desktop

Next.js (App Router), Tailwind CSS v4, shadcn/ui, GSAP and react-icons.
Boot screen, lock screen with your photo, draggable windows, Start menu,
Ctrl + K search, a terminal, and a downloadable CV.

## 1. Set it up (5 minutes)

```bash
npx create-next-app@latest priime-os --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
cd priime-os

npx shadcn@latest init            # pick any base colour, it gets replaced
npx shadcn@latest add command context-menu tooltip slider switch calendar sheet

npm install gsap react-icons fast-xml-parser react-markdown remark-gfm
```

Now copy everything from this folder into the new project and **overwrite**
when asked: `app/`, `components/os/`, `components/apps/`, `data/`, `lib/`
and `public/`. Leave `components/ui/` and `lib/utils.ts` alone: shadcn made
those. Then:

```bash
npm run dev
```

Open http://localhost:3000. If a shadcn component complains about a missing
package, run the `npm install` command it suggests.

## 2. Edit your content: one file

Everything lives in **`data/site.ts`**. Real: your name, tagline, wallpaper and
profile photo. Everything else is placeholder and marked `PLACEHOLDER`.

| To change...                       | Edit in `data/site.ts`            |
| ---------------------------------- | --------------------------------- |
| Name, tagline, email, phone        | `name`, `tagline`, `email`, ...   |
| "Open to work" chip and card       | `availability`                    |
| Sticky note, "Right now" card      | `note`, `now`                     |
| About page, specs, how you work    | `about`                           |
| Skills and what you are learning   | `skills`, `learning`              |
| Jobs and education                 | `experience`, `education`         |
| Projects                           | `projects`                        |
| Links (GitHub, LinkedIn, X)        | `socials`                         |
| Desktop icons and taskbar apps     | `desktopItems`, `taskbarApps`     |
| Testimonials (images in the folder)| `testimonials`                    |
| Sign-in password on/off            | `signIn.requirePassword`          |
| Assistant name and greeting        | `assistant`                       |
| Accent colours                     | `accents`                         |
| Notepad text                       | `readme`                          |

Add a project: copy one object in `projects`, change it, save. It appears in
the Projects app, in search and in the terminal. Skills, jobs and links work
the same way.

## 2b. The voice assistant (Groq)

The assistant at the top centre (click it, or press `Ctrl + J`) talks, listens, opens
things, plays podcast episodes and explains the portfolio. It calls Groq from the server,
so your keys stay private.

1. Make two keys at https://console.groq.com/keys
2. Copy `.env.example` to `.env.local` and fill in:

```
GROQ_API_KEY=your-first-key
GROQ_API_KEY_FALLBACK=your-second-key
GROQ_MODEL=openai/gpt-oss-20b
```

3. Restart `npm run dev`. On Vercel, add the same variables in Project Settings.

If the first key runs out of quota (or fails), the second is used automatically. If both
fail, a basic built-in helper still opens apps and gives short answers. Check the model
name against the list in your Groq console; change `GROQ_MODEL` if it has moved.

Voice uses the browser's built-in speech tools: Chrome, Edge and Safari can listen;
Firefox can type only.

## 2c. Writing (blog and articles)

Posts are Markdown files in `content/writing`. Copy one, change the header and write.

```
---
title: My post
type: blog          (blog or article)
date: 2026-11-10    (a future date hides it until that day)
summary: One sentence.
tags: one, two
---
```

Every post gets its own page, `/writing/post-name`, with link previews, plus
`/writing/rss.xml` and a sitemap. Those pages skip the boot and lock screens. The same
posts open in the Writing app on the desktop and appear as files in File Explorer.
A post dated in the future shows up on its own within about 10 minutes of that day.
Set `site.url` in `data/site.ts` to your real address.

## 2d. Podcasts

Add each show to the `podcasts` array in `data/site.ts` with its RSS feed address
(from Spotify for Creators or any podcast host). Episodes load from the feed and refresh
every 15 minutes. The Podcast app plays them in one player that keeps going when you close
the window, with a mini player in the taskbar. Each episode also gets a page at
`/podcast/show-id/episode-name`.

## 2e. Notes drop box and newsletter (Supabase)

1. Create a free project at https://supabase.com
2. SQL Editor: paste and run `supabase/schema.sql`
3. Project Settings > API: copy the URL and the **service role** key into `.env.local`
   (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`). Never put these in code or share them.

Both tables are locked: visitors can add notes and subscribe, and can never read anything.
Read your notes and subscribers in the Supabase dashboard (Table Editor). Notes have a
`status` you can change: new, read, done, archived.

Newsletter signups ask for a confirmation click if you set `GMAIL_USER` and
`GMAIL_APP_PASSWORD` (a Google App Password; see `.env.example`). Without them,
signups are accepted straight away. To send an issue, export confirmed subscribers from
Supabase and use your email service, or connect one later.

## 2e-2. Newsletter with morning approval

Newsletters are Markdown files in `content/newsletter`, just like posts in `content/writing`:

```
---
subject: The subject line
preview: The grey preview text shown beside the subject in an inbox
date: 2026-12-21         (the first morning you get the approval email)
article: article-slug    (the post that {{article_link}} opens)
topics: articles         (blog, articles or both: who receives it)
---
```

How it runs:

1. Every morning a GitHub Actions workflow (`.github/workflows/newsletter-morning.yml`) calls the site
   (`/api/cron/newsletter`). The site looks for newsletters whose `date` has arrived and that you haven't approved
   yet, and for each one emails **you** a preview with a "Review and approve" button. The workflow is set for
   06:47 UTC, which is 07:47 in Lagos. The odd minute is deliberate: GitHub is busiest at the start of each hour
   and often delays or drops runs then. Even with a delay it should land before 9AM.
   Vercel's own cron in `vercel.json` (07:00 UTC) stays on as a backup. It is safe to call the site more than
   once a day: you still get one email per morning. Delete `vercel.json` if you want GitHub Actions only.
2. The button opens `/newsletter/approve`, a page with the full preview, how many people will get it, and two
   buttons: **Approve and send** and **Discard**. Opening the link never sends anything by itself.
3. When you approve, each confirmed subscriber who chose a matching topic gets their own email with their
   own unsubscribe link. Nobody gets the same issue twice. If you don't approve, you get the same email again
   the next morning until you approve or discard it. Nothing is sent on a morning with nothing waiting.
4. If a send is cut short (a long list, or Gmail's daily sending limit), the next morning's job carries on from
   where it stopped. Addresses that fail are retried up to 3 times in total.

Setup, once:

1. Run the two new tables at the bottom of `supabase/schema.sql` (`newsletter_issues`, `newsletter_deliveries`)
   in the Supabase SQL editor.
2. In Vercel > Project Settings > Environment Variables, add `CRON_SECRET` (a long random text). Optionally add
   `NEWSLETTER_OWNER_EMAIL` if the approval email should go somewhere other than `GMAIL_USER`. Redeploy.
3. In GitHub > your repository > Settings > Secrets and variables > Actions, add two repository secrets:
   `CRON_SECRET` (the same value as on Vercel) and `SITE_URL` (your live address, for example
   `https://priime-space.vercel.app`). Then open the Actions tab, choose "Newsletter morning check" and press
   **Run workflow** once to test. If a newsletter is due you'll get the email within a minute.
   GitHub's schedule is best-effort. It can run late (sometimes by an hour or more) or skip a run, and in a public
   repository it switches scheduled workflows off after 60 days with no repository activity. Committing a new post
   or newsletter counts as activity. If a morning is missed, press **Run workflow**.
4. Gmail limits how many emails one account can send in a day (about 500 for a free Gmail account). Past that,
   the rest are retried the next morning.

### Resending confirmation emails

People who sign up are "pending" until they confirm. To email the ones who never did:

1. Run the "Confirmation reminders" block at the bottom of `supabase/schema.sql` in the Supabase SQL editor (once).
2. GitHub > Actions > **Resend newsletter confirmations** > Run workflow. Leave **dry run** ticked the first time:
   it only counts who would be emailed. Then run it again with dry run unticked.
3. Each person gets at most 3 confirmation emails in total, at least 3 days apart, so nobody is pestered. People
   who confirmed or unsubscribed are never emailed. The log shows counts only, never email addresses.
4. The same Gmail daily limit applies as for newsletters (about 500 a day for a free account). Use the **limit**
   box to send in batches, and run it again later for the rest.
5. **Weekly automatic run.** The workflow also runs every Tuesday at 09:13 Lagos time (08:13 UTC), sending up to 100
   reminders. It is switched off until you add a repository variable: GitHub > Settings > Secrets and variables >
   Actions > Variables > New repository variable, name `AUTO_RESEND`, value `true`. Do a manual run first so you
   know who it will email. Delete the variable to switch it off again. Because of the 3-email cap and the 3-day
   gap, a weekly run sends each unconfirmed person a reminder, then another a week later, then stops.

The email itself now says plainly that the button opens a page where you press **Confirm subscription**, and that page
says the same. Many people stop after the first click, so the wording matters. A person who is still pending keeps the
same link if they sign up again, so an older email's link keeps working.

## 2e-3. Article links that open as a sheet

`/read/post-name` opens the desktop with that post sliding up from the bottom in its own sheet, covering about
80% of the screen. Close it with the X, Esc, a tap outside it, or a swipe down on the handle. A small pill
brings it back. This is the link the newsletter uses. The plain page at `/writing/post-name` still exists and
is the address search engines use.

## 2f. Webinar registration (/webinar)

Share `https://your-site/webinar`. It opens the desktop with the **Webinar** window
already open (no boot, lock screen or password), and the same window is on the desktop and in
Start. The questions, options and dates are in `site.webinar` in `data/site.ts`.

1. Run the new `webinar_registrations` block in `supabase/schema.sql` (SQL Editor).
2. Answers are saved there; registering twice with the same email updates the answers.
3. Newsletter consent is **not** stored with the registration. It goes to `subscribers`,
   with the usual confirmation email. Event emails go to every registrant either way
   (needs `GMAIL_USER` and `GMAIL_APP_PASSWORD`).

## 2g. 3D buttons

`.btn-3d` in `app/globals.css`, with variants `--glass`, `--danger`, `--white`, `--paper`, `--ink`
and `--sm`. The default follows the accent colour from Settings. `btn.primary` / `btn.ghost`
in `components/apps/ui.tsx` and the shadcn `Button` already use it. Add the class to any new button.

## 3. Images

* **Wallpaper:** replace `public/wallpaper.jpg`. To choose which part stays in
  view on small screens, change `wallpaperFocus` (for example `"70% 25%"`).
* **Testimonials:** replace the images in `public/testimonials` (screenshots of real messages work well) and edit `testimonials` in `data/site.ts`.
* **Lock-screen photo:** replace `public/profile.jpg` with a square image
  (about 600 x 600). It is shown in a circle.
* **Browser icon:** replace `app/icon.png`.

## 4. The CV

The site downloads **`public/cv/priime-cv.pdf`**. The one included uses the
placeholder content. To make yours:

1. Edit `data/site.ts`.
2. Run the site and open **/cv**. It is a print-ready CV built from your data.
3. Click "Print or save as PDF", choose "Save as PDF", and save it over
   `public/cv/priime-cv.pdf`.

(Or just replace the PDF with a CV you already have.)

## 5. The glass look

Styled after Windows 11 acrylic: dark, calm and lightly frosted. All of it comes
from three classes in `app/globals.css`:

* `.mica` for windows and widgets
* `.mica-strong` for Start, search and quick settings (denser, easier to read)
* `.mica-bar` for the taskbar (edge to edge, hairline on top)

To change how the glass feels, edit `--glass-alpha` (higher is more opaque) and
`--glass-blur` in `.mica` and `.mica-strong`. Visitors who ask their device for
"reduce transparency" get solid panels instead.

## 6. Where things are

```
app/            page, layout, global styles, /cv
components/os/  desktop, taskbar, Start menu, search, windows, lock and boot screens
components/apps One file per app: About, Projects, Skills, Experience, Contact,
                Terminal, Notes, Settings, CvViewer
data/site.ts    all your content
lib/app-meta.ts the list of apps: names, icons, colours, default window sizes
lib/os-store.tsx  window manager (open, close, minimize, maximize, focus)
lib/settings.tsx  accent colour, wallpaper dimming, widgets, reduced motion
```

**Add an app:** add an id and entry in `lib/app-meta.ts`, make a component in
`components/apps/`, and register it in `components/apps/registry.ts`. It then
appears in Start, search and the terminal's `open` command.

**Change the look:** colours and fonts are at the top of `app/globals.css`
(`--sun` is the accent) and in `app/layout.tsx` (the fonts).

## Shortcuts

* `Ctrl + K` or `/`: search
* `Ctrl + J`: voice assistant
* Podcast: space does not play; use the play buttons (the player keeps going when you close the window)
* `F11`: full screen (works on the lock screen too)
* `Esc`: close a panel
* Drag a window to the top edge to maximize, or to a side edge to fill half
* Double-click a title bar to maximize
