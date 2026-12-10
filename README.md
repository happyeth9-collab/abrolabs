# AbroLabs website

Next.js 16 + Supabase. Deploys to Vercel. Works with built-in starter content until Supabase is connected.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Pages

| Path | What |
| --- | --- |
| `/` | Home: all the experiments (dither hero, liquid text, exploded logo, accordion, before/after, spiral gallery, ASCII video, 3D depth, point-cloud portrait, venom buttons) |
| `/work` | All projects |
| `/work/<slug>` | One project: cover, story, video, image gallery, details |
| `/team` | Leaders, developers, designers, engineers |
| `/admin` | Dashboard (Supabase login) |

## Connect Supabase (once)

1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run. (Safe to run again after updates.)
3. Authentication → Users → **Add user** (your email + password).
4. Make yourself admin: run the last line of `schema.sql` with your email.
5. Copy `.env.example` to `.env.local` and fill in the URL and anon key (Project Settings → API).
6. Open `/admin`. In each tab, **Import starter content** to start editing the defaults.

## Deploy on Vercel

1. Push this folder to GitHub, then **Import** it on vercel.com.
2. Add the environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus `NEXT_PUBLIC_SITE_URL` (your domain).
3. Deploy. Saving in the dashboard refreshes the live site at once.

## Editing from the dashboard

- **Site settings:** phone, email, Telegram/TikTok/Facebook/Instagram/LinkedIn/YouTube links, brand colours, show or hide each home section, and media for the effects (ASCII video, portrait photo, depth photo + depth map).
- **Projects:** name/summary/story in English, Amharic and Afaan Oromo; cover, video (upload or YouTube/TikTok link), gallery, client, location, year, services, tech, live link.
- **Team / Services:** the same, with photos.
- **Inbox:** messages from the contact form.

## Performance notes

- Every effect is hand-written Canvas/WebGL (no three.js). Each one pauses when off-screen and caps pixel density on phones.
- Pages are prerendered static HTML, refreshed when you save in the dashboard.
- `prefers-reduced-motion` turns the motion down.
