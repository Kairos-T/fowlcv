# FowlCV

> **The easiest resume builder you'll ever use!**

A free, open-source resume builder. Customize templates, edit your information, and export a PDF—no account required.

[Try FowlCV](https://fowlcv.kairostay.com/) · [Report an issue](https://github.com/Kairos-T/fowlcv/issues) · [MIT license](LICENSE)

![FowlCV resume builder](public/social-preview-v2.png)

## Features

- Templates with editable sample content and a gallery preview using your own information.
- Custom typography, margins, spacing, column ratios, page breaks, section and entry order, photos, and icons.
- Flexible sections, including projects, skills, and languages with optional proficiency graphics.
- Multiple resumes with duplication, individual or collection backups, and A4/Letter PDF export with clickable links.
- LinkedIn import from copied profile text or your downloaded ZIP/CSV account data, with a review before creating a resume.
- Settings search, a guided walkthrough, and an Information page with FAQs.

## Run locally

Use Node.js **20.19+, 22.12+, or 24+** (a current LTS release is recommended).

```sh
git clone https://github.com/Kairos-T/fowlcv.git
cd fowlcv
npm ci
npm run dev
```

Open **http://localhost:5173**. Use `npm run dev -- --port 3000` to change the port.

Build with `npm run build` and serve `dist/` on any static host. Vercel build settings and caching are included in `vercel.json` (**Vite**, `npm run build`, `dist`). Set `SITE_URL` to your domain (including a subdirectory, if needed); optional `SITE_TITLE` and `SITE_DESCRIPTION` customize sharing metadata. `npm run preview` serves the production build locally.


## Saving your work

Resumes stay in your browser. Use **Editable backup** for an editable copy and **Export PDF** for a finished copy. Clear site data or change browsers/domains and local resumes will not follow you. Web fonts and custom icon URLs contact their respective providers.

## Contributing

Built with Svelte, JavaScript/TypeScript, CSS, and Vite. Run `npm run check`, `npm test`, and `npm run build` before submitting a pull request. Include screenshots for visual changes.

When changing templates, regenerate their example thumbnails with `npx playwright install chromium` followed by `npm run previews:generate`. Commit the generated preview assets with your changes; normal deployments do not need a browser.

[MIT license](LICENSE)
