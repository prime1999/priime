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
