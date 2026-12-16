#!/usr/bin/env node
/**
 * Private Dev / Build Sync Helper
 * Fetches the CMS bundle from the central ERP using NV_SYNC_KEY (server-side / CI only)
 * and writes public/cms-sync/bundle.json + section JSONs so visitor pages load 100% locally.
 *
 * Usage:
 *   NV_SYNC_KEY="your_sync_key" npm run sync:pull
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cmsDir = path.join(rootDir, 'public', 'cms-sync');

const syncKey = process.env.NV_SYNC_KEY || '';
const tenantId = process.env.VITE_TENANT_ID || '45';
const apiBase = (process.env.VITE_API_BASE_URL || 'https://api.nextvalley.in/api/frontend').replace(/\/+$/, '');

if (!syncKey) {
  console.error('Missing NV_SYNC_KEY environment variable. Never commit or expose sync keys in client code.');
  process.exit(1);
}

const url = `${apiBase}/bundle?tenant_id=${encodeURIComponent(tenantId)}`;
const resp = await fetch(url, {
  headers: {
    Accept: 'application/json',
    'X-NV-Sync-Key': syncKey
  }
});

if (!resp.ok) {
  console.error(`Bundle pull failed with HTTP ${resp.status}`);
  process.exit(1);
}

const payload = await resp.json();
const bundle = payload?.data && typeof payload.data === 'object' ? payload.data : payload;

if (!bundle || !bundle.sections) {
  console.error('Unexpected bundle format received from ERP API.');
  process.exit(1);
}

await fs.mkdir(cmsDir, { recursive: true });
await fs.writeFile(path.join(cmsDir, 'bundle.json'), JSON.stringify(bundle, null, 2), 'utf8');

for (const [sectionName, sectionData] of Object.entries(bundle.sections)) {
  if (/^[a-z0-9_]+$/.test(sectionName)) {
    const envelope = {
      success: true,
      status: 'success',
      message: 'Loaded from local synced CMS cache',
      data: sectionData,
      synced_at: new Date().toISOString()
    };
    await fs.writeFile(path.join(cmsDir, `${sectionName}.json`), JSON.stringify(envelope, null, 2), 'utf8');
  }
}

console.log(`Synced CMS bundle for tenant ${tenantId} to public/cms-sync/bundle.json`);
