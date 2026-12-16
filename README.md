# M. G. SENIOR SECONDARY SCHOOL — Public Website (React + Vite)

Production-ready public school website for **M. G. SENIOR SECONDARY SCHOOL** (Goalpara, Assam — Tenant ID `45`) built with a strict split architecture:

- **Static CMS Content (13 sections) & Media:** Loaded **exclusively** from local synced files (`/cms-sync/bundle.json` and `/cms-sync/media/`), managed by `public/sync.php` and `public/nv-cms-client.js`. Zero fallback to ERP backend APIs for static content.
- **Dynamic Student & Admission Workflows (6 endpoints):** Routed directly to `https://api.nextvalley.in/api/frontend` for Online Admission submission, Admission Status tracking, Admit Card lookup, Student Exams, Marksheet view, and Marksheet PDF download.

## Project Structure

- `public/sync.php` — PHP 8.0+ signed webhook sync receiver & pull endpoint (upload to web root `public_html/sync.php`)
- `public/nv-cms-client.js` — Local-only CMS & Live ERP SDK (`window.NextValleyCMS`)
- `public/.htaccess` — Apache SPA rewrite rules preserving `sync.php`, `nv-cms-client.js`, and `/cms-sync/`
- `scripts/pull-cms.mjs` — Private server/dev script to pull `/cms-sync/bundle.json` using `NV_SYNC_KEY` (never expose sync keys in browser bundles)
- `src/config/schoolConfig.js` — Centralized school identity, local CMS path, and live API base URL
- `src/services/cmsClient.js` — Strict split client wrapping `window.NextValleyCMS`
- `src/pages/` — `HomePage`, `NewsPage`, `StaffPage`, `GalleryPage`, `AdmissionPage`, `AdmissionStatusPage`, `PortalPage`, `ContactPage`

## Development & Build

```bash
npm install
npm run dev
npm run build
```

### Optional Local CMS Pull (Dev / Build)

```bash
NV_SYNC_KEY="your_sync_key" npm run sync:pull
```

## Production Deployment

1. Run `npm run build` to generate `dist/` (includes `sync.php`, `nv-cms-client.js`, `.htaccess`, and `cms-sync/`).
2. Upload the contents of `dist/` to `public_html/` on `mggoalpara.com`.
3. Verify `https://mggoalpara.com/sync.php?action=health` returns `{"ok": true, ...}` with `"writable": true`.
4. Trigger initial sync via ERP admin push or `GET https://mggoalpara.com/sync.php?action=pull&key=<SYNC_KEY>`.
