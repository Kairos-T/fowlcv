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

Use a supported Node.js LTS release (minimum **20.12**). No dependencies to install.

```sh
git clone https://github.com/Kairos-T/fowlcv.git
cd fowlcv
npm run dev
```

Open **http://localhost:5173**. Use `npm run dev -- --port 3000` to change the port.


## Saving your work

Resumes stay in your browser. Use **Editable backup** for an editable copy and **Export PDF** for a finished copy. Clear site data or change browsers/domains and local resumes will not follow you. Web fonts and custom icon URLs contact their respective providers.

## Contributing

Built with native JavaScript modules and CSS, with a dependency-free static build. Run `npm test` and `npm run build` before submitting a pull request. Include screenshots for visual changes.

[MIT license](LICENSE)
