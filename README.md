# studio-array
Website for studio-array.com

## Cloudflare Pages

This is a static Astro site and deploys cleanly to Cloudflare Pages.

Dashboard settings:

- Framework preset: `Astro`
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: pinned by `.node-version`

The contact form is handled by a Cloudflare Pages Function at `/api/contact`.
Set these Cloudflare Pages environment variables before deploying it:

- `RESEND_API_KEY`
- `CONTACT_FROM_EMAIL` (must be a verified Resend sender, for example `Array Studio <hello@studio-array.com>`)
- `CONTACT_TO_EMAIL` (defaults to `art.arraystudio@gmail.com` if omitted)

Web3Forms is not required. A browser-only static site still needs an email
delivery service, so this project uses Resend from the Cloudflare Function.

Local commands:

```sh
npm install
npm run build
npm run preview
```

## Editing Work And News Media

Work entries live in `src/data/work/*.json`; news entries live in
`src/data/news/*.json`. Set the main card/hero image with `image`. Work entries
can also set the hover/gallery images with `gallery`:

```json
{
  "image": "apprentice-ship-program-6002",
  "gallery": [
    "apprentice-ship-program-6009",
    "apprentice-ship-program-6012",
    "apprentice-ship-program-6020"
  ]
}
```

You can use a named media key from `src/data/media.ts`, or put a file in
`public/images` and use its public path, such as `/images/example.jpg`.

Direct upload with Wrangler:

```sh
npm run cloudflare:deploy
```

Wrangler needs Cloudflare authentication before it can upload. In a local
interactive terminal you can run:

```sh
npx --yes wrangler login
```

In non-interactive environments, create a Cloudflare API token with Cloudflare
Pages edit/deploy access and export it before deploying:

```sh
export CLOUDFLARE_API_TOKEN="your-token"
npm run cloudflare:deploy
```

For local Cloudflare Pages emulation:

```sh
npm run cloudflare:preview
```
