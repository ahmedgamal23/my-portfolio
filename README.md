# Ahmed Gamal — Software Engineer Portfolio

A bilingual English / Arabic portfolio built with Next.js App Router, TypeScript, Tailwind CSS 4, Framer Motion, and Lucide React. The content is based on the supplied résumé and the Tamyinni and Rafiq project folders.

## Run locally

1. Install Node.js 20.9 or newer.
2. Run `npm install` and `npm run dev`.
3. Open `http://localhost:3000`.

## Deploy to Vercel

1. Import this project in Vercel from its Git repository. Vercel detects Next.js and uses `npm run build` automatically; no static output directory or standalone server bundle is required.
2. In the Vercel project, open **Storage**, create a **private Blob** store, then connect it to this project for Production and Preview (and Development if you want to use the same store locally). The SDK uses Vercel OIDC for connected deployments. The production app reads the current portfolio JSON directly from private storage and writes changes there, so admin changes persist across serverless instances and redeploys.
3. Add `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` under **Project Settings → Environment Variables** for Production and Preview. Use a unique production password and a random session secret of at least 32 characters. Local `.env.local` values are ignored by Git and are not copied to Vercel.
4. Set `NEXT_PUBLIC_SITE_URL` to the production URL or custom domain when available. Without it, metadata, sitemap, and robots use Vercel's project URL when supplied by the build environment.
5. Add the SMTP variables from `.env.example` if you want the contact form to send email. Otherwise the direct email link remains available.
6. Deploy from the Vercel dashboard or run `npx vercel` from this project directory.

Vercel Blob credentials are supplied by connecting the store to the project; do not add Blob credentials with a `NEXT_PUBLIC_` prefix. If the private Blob store is not connected, the public portfolio still renders its included default content, while admin saves return a setup message instead of pretending the change was persisted.

## Private content administration

- Copy `.env.example` to `.env.local`, then set a private `ADMIN_USERNAME`, a long unique `ADMIN_PASSWORD`, and an `ADMIN_SESSION_SECRET` with at least 32 random characters. Never expose these as `NEXT_PUBLIC_*` variables or commit `.env.local`.
- Start the app and open `/admin` directly. The page is not linked from the public portfolio and sends `noindex` metadata; the API still requires a signed, HTTP-only session, so an undisclosed URL is not used as a security measure.
- Add, edit, or remove projects and skill groups, then choose **Save & publish**. The homepage reads the updated data on its next request. Project case-study paths, preview image paths, repository URLs, and demo links are optional.
- Content is stored in `data/portfolio-content.json` during local development. On Vercel, the same content uses a private Blob object with origin reads so edits show on the next page request. For local Blob-backed development, connect the store to Development and run `vercel env pull`; otherwise local development continues to use the JSON file.
- The sign-in limiter and session are designed for a single self-hosted Node process. Use shared persistent storage and centralized rate limiting for multi-instance deployments.

## Configure contact email

Copy `.env.example` to `.env.local` and set the SMTP server credentials, sender, recipient, and public site URL. The contact endpoint validates submissions with Zod, checks a honeypot field, and applies a small in-memory rate limit. The in-memory limit is best-effort for a single Node process; use an edge or shared store for multi-instance deployments. Without SMTP configuration, visitors can still use the direct email link.

## Content notes

- The downloadable résumé is copied to `public/media/resume/ahmed-gamal.pdf`.
- Supplied Tamyinni and Rafiq demo videos are under `public/media/` and embedded in their case studies.
- Tamyinni preview images are supplied application captures.
- The Engineering section is maintained as Markdown under `content/engineering/` and published at `/engineering/<slug>`.
- Rafiq is documented as per-installation / per-database software in its README; it is not described as a multi-tenant SaaS here.
- No live application URL, public project repository URL, or benchmark is supplied, so the case studies do not claim one.
- Experience dates and descriptions reflect the résumé as provided, including overlapping role dates.
- Set `NEXT_PUBLIC_SITE_URL` to the deployed origin to generate production sitemap and canonical Open Graph URLs.
