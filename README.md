# FowlCV

A free, open source resume editor. No account or backend required.

Run with Node.js 20 or newer:

```sh
npm run dev
```

Open http://localhost:5173. No dependencies need to be installed.

- Edit your profile, experience, education, skills, and links.
- Start with six featured templates, or choose **View all templates** to browse 26 designs in Simple, Modern, Creative, Photo, and Compact categories. Each template includes recommended fonts, colors, columns, margins, and line spacing. Tick **Keep my current style settings** to preserve your adjustments instead.
- Font size scales every part of the resume. Reset it to 10 pt from Design → Typography.
- Add structured GitHub, X, LinkedIn, Instagram, email, website, and other links. Each link can use its built-in icon or a custom icon image URL. Older free-text links automatically migrate to structured entries.
- Set icons independently for every default or additional section and each link. **Show all icons** reflects mixed choices and can turn every icon on or off.
- Rename default section headings, with a reset option for each.
- Upload a local photo, crop it with zoom and position controls or by dragging, rotate it, and show or hide it on the resume. Crop settings are saved with the document.
- Display skills as tags, inline text, or point form. Choose dot, circle, square, dash, arrow, check, or no bullets.
- Add Projects, Certifications, Volunteering, Publications, Awards, Languages, or custom sections. Rename, hide, reorder, and remove custom sections; add multiple entries with URLs and paragraph or bullet descriptions.
- Each section has appropriate fields: languages have proficiency choices, certifications have issuers and credential IDs, and publications have authors and publishers. Optional details and section formatting can be expanded as needed.
- Enter start and end dates separately, using month/year or year-only precision. Choose Present for ongoing entries. A separator appears only when both endpoints are set; invalid ranges show an inline error and do not replace saved dates. Older date strings migrate automatically. Choose readable month names, MM-YYYY, MM/YYYY, YYYY-MM, or year-only output across the resume.
- Email, phone, website, social, project, and credential links stay clickable in browser-generated PDFs.
- Changes save to local storage in your current browser. Use **Save file** to download a portable JSON backup. Reopen it from **Content → Open a saved resume**.
- Preview resumes as separate, numbered A4 or Letter sheets with visible page breaks and a clear page count. The PDF uses those same content fragments and repeats the selected print margins on every page.
- Choose **Export PDF**, then **Save as PDF** in your browser's print dialog. Turn off browser headers and footers for a clean document.
- Undo and redo edits from the preview toolbar.

`npm test` checks saved-file compatibility, typed sections, date migration and validation, template filtering, custom formatting, and link handling.

`npm run build` creates a static site in `dist/`. Run `npm run preview` to preview the build or host that directory with any static web server.

Resume data and uploaded photos stay in your browser. Custom icon URLs load images directly from their hosts. Google Fonts supplies the interface fonts; system fonts are used as fallbacks when offline. Printing uses your browser and may vary slightly across browsers. Longer entries split across pages with repeated section headings and consistent margins.

Licensed under MIT. See LICENSE.
