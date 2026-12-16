import { SCHOOL_CONFIG } from '../config/schoolConfig';

/**
 * Unified CMS & ERP Client for M. G. SENIOR SECONDARY SCHOOL.
 *
 * STRICT SPLIT ARCHITECTURE:
 * - Static CMS data (13 sections) loads EXCLUSIVELY from local synced files (/cms-sync/bundle.json)
 *   via window.NextValleyCMS (from /nv-cms-client.js) or direct local fetch. Zero ERP fallback.
 * - Live dynamic workflows (6 endpoints) call central ERP backend APIs only.
 */

function getSdk() {
  if (typeof window !== 'undefined' && window.NextValleyCMS) {
    window.NextValleyCMS.configure({
      tenantId: SCHOOL_CONFIG.tenantId,
      localBasePath: SCHOOL_CONFIG.localCmsBase,
      liveApiBase: SCHOOL_CONFIG.liveApiBase
    });
    return window.NextValleyCMS;
  }
  return null;
}

export function isApiSuccess(res) {
  return Boolean(res && (res.success === true || res.status === 'success'));
}

async function fetchJsonStrict(url, options) {
  const resp = await fetch(url, options || { headers: { Accept: 'application/json' } });
  const contentType = resp.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`HTTP ${resp.status}: Non-JSON response received`);
  }
  const data = await resp.json();
  if (!resp.ok || (data && (data.success === false || data.status === 'error'))) {
    const err = new Error((data && data.message) || `Request failed with HTTP ${resp.status}`);
    err.status = resp.status;
    err.payload = data;
    throw err;
  }
  return data;
}

/**
 * Load local /cms-sync/bundle.json ONLY.
 * Never falls back to ERP backend APIs.
 */
export async function loadLocalBundle(force = false) {
  const sdk = getSdk();
  if (sdk) {
    const bundleUrl = `${SCHOOL_CONFIG.localCmsBase}/bundle.json`;
    // Guard against Vite dev/SPA HTML fallback returning 200 text/html for missing bundle.json
    const probe = await fetch(bundleUrl, { headers: { Accept: 'application/json' } });
    const ctype = probe.headers.get('content-type') || '';
    if (!probe.ok || !ctype.includes('application/json')) {
      const err = new Error('Local CMS bundle has not been synced yet.');
      err.code = 'NOT_SYNCED';
      throw err;
    }
    return sdk.loadBundle(force);
  }

  const localUrl = `${SCHOOL_CONFIG.localCmsBase}/bundle.json`;
  const resp = await fetch(localUrl, { headers: { Accept: 'application/json' } });
  const ctype = resp.headers.get('content-type') || '';
  if (!resp.ok || !ctype.includes('application/json')) {
    const err = new Error('Local CMS bundle has not been synced yet.');
    err.code = 'NOT_SYNCED';
    throw err;
  }
  return resp.json();
}

/* ============================================================================
 * 6 LIVE DYNAMIC BACKEND APIs ONLY
 * ========================================================================== */

export async function submitAdmission(formDataOrPayload) {
  const sdk = getSdk();
  const res = sdk
    ? await sdk.submitAdmission(formDataOrPayload)
    : await fetchJsonStrict(
        `${SCHOOL_CONFIG.liveApiBase}/submit_admission?tenant_id=${encodeURIComponent(SCHOOL_CONFIG.tenantId)}`,
        formDataOrPayload instanceof FormData
          ? { method: 'POST', body: formDataOrPayload }
          : {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ tenant_id: SCHOOL_CONFIG.tenantId, ...(formDataOrPayload || {}) })
            }
      );

  if (!isApiSuccess(res)) {
    throw new Error(res?.message || 'Unable to submit admission application.');
  }
  return res;
}

export async function checkAdmissionStatus(referenceNo) {
  const cleanRef = String(referenceNo || '').trim();
  if (!cleanRef) {
    throw new Error('Please enter a valid Reference Number.');
  }
  const sdk = getSdk();
  const res = sdk
    ? await sdk.checkAdmissionStatus(cleanRef)
    : await fetchJsonStrict(
        `${SCHOOL_CONFIG.liveApiBase}/admission_status?tenant_id=${encodeURIComponent(SCHOOL_CONFIG.tenantId)}&reference_no=${encodeURIComponent(cleanRef)}`
      );

  if (!isApiSuccess(res)) {
    throw new Error(res?.message || 'Unable to fetch admission status.');
  }
  return res;
}

export async function getAdmitCard(payload) {
  const sdk = getSdk();
  const res = sdk
    ? await sdk.getAdmitCard(payload)
    : await fetchJsonStrict(`${SCHOOL_CONFIG.liveApiBase}/admit_card`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ tenant_id: SCHOOL_CONFIG.tenantId, ...(payload || {}) })
      });

  if (!isApiSuccess(res)) {
    throw new Error(res?.message || 'Admit card could not be found.');
  }
  return res;
}

export async function getStudentExams(registerNo, sessionId) {
  const cleanReg = String(registerNo || '').trim();
  if (!cleanReg) {
    throw new Error('Please enter a Register Number.');
  }
  const sdk = getSdk();
  let url = `${SCHOOL_CONFIG.liveApiBase}/student_exams?tenant_id=${encodeURIComponent(SCHOOL_CONFIG.tenantId)}&register_no=${encodeURIComponent(cleanReg)}`;
  if (sessionId) {
    url += `&session_id=${encodeURIComponent(sessionId)}`;
  }
  const res = sdk ? await sdk.getStudentExams(cleanReg, sessionId) : await fetchJsonStrict(url);

  if (!isApiSuccess(res)) {
    throw new Error(res?.message || 'Unable to retrieve student exams.');
  }
  return res;
}

export async function getMarksheet(params) {
  const sdk = getSdk();
  const query = new URLSearchParams({
    tenant_id: String(SCHOOL_CONFIG.tenantId),
    ...Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== ''))
  });
  const res = sdk
    ? await sdk.getMarksheet(Object.fromEntries(query.entries()))
    : await fetchJsonStrict(`${SCHOOL_CONFIG.liveApiBase}/marksheet?${query.toString()}`);

  if (!isApiSuccess(res)) {
    throw new Error(res?.message || 'Marksheet could not be retrieved.');
  }
  return res;
}

export function getMarksheetPdfUrl(params) {
  const filtered = Object.fromEntries(
    Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
  );
  const sdk = getSdk();
  if (sdk) {
    return sdk.getMarksheetPdfUrl(filtered);
  }
  const query = new URLSearchParams({
    tenant_id: String(SCHOOL_CONFIG.tenantId),
    ...filtered
  });
  return `${SCHOOL_CONFIG.liveApiBase}/download_marksheet_pdf?${query.toString()}`;
}
