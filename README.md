# studio-array
Website for studio-array.com

## Cloudflare Pages

This is a static Astro site and deploys cleanly to Cloudflare Pages.

Dashboard settings:

- Framework preset: `Astro`
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: pinned by `.node-version`

Set this Cloudflare Pages environment variable before deploying the contact form:

- `PUBLIC_WEB3FORMS_ACCESS_KEY`

Local commands:

```sh
npm install
npm run build
npm run preview
```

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
