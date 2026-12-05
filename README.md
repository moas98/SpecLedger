# SpecLedger

Swagger / OpenAPI snapshots, version diff and Markdown export — a dependency-free HTML + CSS + JavaScript tool that runs entirely in your browser.

Upload a `swagger.json`, keep it as a snapshot, compare it with an older one to see exactly what changed, and export any selection of endpoints (by tag or one by one) as a single Markdown file with everything a developer needs.

## Run it

1. Keep these files together in one folder: `index.html`, `styles.css`, `app.js`, `i18n.js`, `favicon.svg`.
2. Open `index.html` in Chrome or Edge (no server, no build step, no install).
3. Drop a `swagger.json` onto the page, or click **Upload swagger.json**.

The Google Fonts link is optional; without internet the page falls back to system fonts.

## How to use

### Snapshots
- Every uploaded file is stored in your browser (IndexedDB) with its upload date, API version, endpoint and schema counts.
- Every upload opens a **name dialog**: edit each snapshot's name before saving, or change the **default name pattern** (tokens `{file}`, `{title}`, `{version}`, `{date}`, `{time}`); the pattern is remembered for next uploads.
- **Duplicate protection:** if a file has no changes compared with a snapshot you already saved (whitespace and key order are ignored), a confirmation dialog says it is a duplicate with nothing new. **Skip** discards it; **Add anyway** saves it with the current date and time added to its name (the date is not repeated if your name pattern already contains `{date}`).
- The two dropdowns at the top choose **Viewing** (the snapshot you work with) and **compared with** (the baseline). After an upload, the previous snapshot becomes the baseline automatically.
- The **Snapshots** tab lists all stored files: view, use as baseline, **rename** (inline, Enter to save, Esc to cancel), **delete** one, or **Delete all**.

### Changes tab
Compares the viewed snapshot with the baseline:
- new and removed endpoints
- changed endpoints: permissions, parameters (type, required, constraints), request body, responses, summary and notes, tags, deprecation
- endpoints affected indirectly because a type they use changed
- new, removed and changed schemas, including enum values and their Arabic / English labels
- API metadata: info, servers, security, tags
- a **Raw JSON differences** list under each item, so any other change in the file is still shown

Copy or download the change report as `.md`, or press **Select new + changed in Explorer** to export just those endpoints.

### Explorer tab
- Search by path, summary, permission or tag; filter by **All / New / Changed**.
- Tick a whole tag or individual endpoints (tags are grouped by their dotted names, e.g. `Home.Identity.Account`).
- The Markdown preview updates live. **Copy MD** or **Download .md**.

### Languages
The interface is available in **English and Arabic** (full right-to-left layout). Use the language button in the header; the choice is remembered, and the first visit follows your browser language. The Markdown export stays in English on purpose (URLs, TypeScript and the original Arabic enum labels are kept as they are).

### Interface
- Light and dark theme (follows your system; the half-circle button in the header switches and remembers it).
- Press `/` anywhere to jump to the endpoint search.
- Status colours are consistent everywhere: green = new, amber = changed, red = removed, violet = affected by a type change.

### Coverage tab
Lists every distinct keyword found in your swagger file and whether the export renders it, plus totals (endpoints, parameters, schemas, enums, examples) and every enum value that has no Arabic label.

## What the Markdown export contains

- **API overview:** title, version, description, servers, security schemes, global security.
- **Per endpoint:** method and URL, tags and tag description, summary, notes, operationId, external docs, deprecation, auth type, **permissions** (role id and name), extensions and overrides.
- **Parameters:** table (name, location, type, required, format, default, example, constraints, description) and a TypeScript `...Params` interface; structured parameters get their own validation table.
- **Request body:** all content types, required flag, examples, multipart encoding, and a **validation table** (type, required, nullable, min/max, pattern, read/write-only, allowed values, validator messages).
- **Responses:** every status and content type with its type, headers, links, examples.
- **TypeScript interfaces** for all referenced schemas (deduplicated across the selection), including unions, `allOf`, additional properties and per-field comments.
- **Enums & locales:** value / English name / Arabic label tables, plus a ready-to-use `as const` object with `en` and `ar` fields.
- **Raw JSON** (checkbox, on by default): the untouched OpenAPI JSON of each selected endpoint and referenced schema, so nothing can be missing. Untick it for smaller files.

## How the data is read

- Permissions come from the `Allowed Roles` text in operation descriptions (`<b>175</b> - Name`), falling back to `x-allowed-roles-*` extensions.
- Enum names come from `x-enumNames`; Arabic labels from description lines like `Entries = 1 | سند قيد`.
- OpenAPI 3.x is the primary target; Swagger 2.0 `definitions` are read too.

## Files

| File | Purpose |
|---|---|
| `index.html` | page structure |
| `styles.css` | styling |
| `app.js` | parsing, storage, diff, Markdown generation, UI |
| `favicon.svg` | site icon (also used in the header) |

## Deploy on Cloudflare (specledger.mohammedalsaigh.dev)

This repo is ready for Cloudflare Workers static assets:

- `wrangler.jsonc` serves the folder and declares the custom domain `specledger.mohammedalsaigh.dev`.
- `.assetsignore` keeps `.git`, `wrangler.jsonc` and `README.md` out of the public site; `_headers` adds basic security headers; `robots.txt` and `sitemap.xml` are included.

Steps:

1. Make sure the zone `mohammedalsaigh.dev` is active in the same Cloudflare account as the `specledger` Worker.
2. Remove any existing manual DNS record named `specledger` (a custom domain creates its own record and refuses to overwrite another one).
3. Commit and push to GitHub. Workers Builds runs `npx wrangler deploy`, which attaches the domain and creates the DNS record and certificate. You can also run `npx wrangler deploy` locally.
4. Open https://specledger.mohammedalsaigh.dev (the certificate can take a few minutes the first time).

Alternative without config: Cloudflare dashboard → Workers & Pages → `specledger` → Settings → Domains & Routes → Add → Custom domain.

## Notes

- Everything stays on your machine; nothing is uploaded anywhere.
- Snapshots live in the current browser profile. Clearing site data or switching browser starts empty.
- A full export of a large API with Raw JSON enabled can be several MB — select by tag for small, focused files.

## Credits

Created by [moas98](https://github.com/moas98).
