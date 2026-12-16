import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, FileCheck2, Loader2, Search } from 'lucide-react';
import { checkAdmissionStatus } from '../services/cmsClient';
import { formatDate } from '../utils/formatters';

export default function AdmissionStatusPanel({ initialRef = '' }) {
  const [referenceNo, setReferenceNo] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (initialRef) {
      setReferenceNo(initialRef);
    }
  }, [initialRef]);

  async function handleLookup(e, overrideRef) {
    if (e) e.preventDefault();
    const ref = (overrideRef ?? referenceNo).trim();
    if (!ref) {
      setError('Please enter your Application Reference Number.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await checkAdmissionStatus(ref);
      setResult(res.data || res);
    } catch (err) {
      setError(err?.message || 'Could not find an application with this reference number.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialRef) {
      handleLookup(null, initialRef);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRef]);

  const statusText = String(result?.status || result?.application_status || 'Pending');
  const lowerStatus = statusText.toLowerCase();
  const statusColor = lowerStatus.includes('approve') || lowerStatus.includes('accept') || lowerStatus.includes('confirm')
    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
    : lowerStatus.includes('reject') || lowerStatus.includes('cancel')
      ? 'bg-rose-100 text-rose-800 border-rose-200'
      : 'bg-amber-100 text-amber-800 border-amber-200';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
          <FileCheck2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Track Online Admission Status
          </h2>
          <p className="text-xs text-slate-500">
            Live status verification from school ERP using your Reference Number
          </p>
        </div>
      </div>

      <form onSubmit={handleLookup} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={referenceNo}
            onChange={(e) => setReferenceNo(e.target.value)}
            placeholder="Enter Reference No (e.g. ADM-2026-001)"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm font-medium focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>Check Status</span>
        </button>
      </form>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Reference Number
              </span>
              <p className="font-mono text-lg font-bold text-slate-900">
                {result.reference_no || referenceNo}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold uppercase ${statusColor}`}
            >
              {lowerStatus.includes('approve') ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
              {statusText}
            </span>
          </div>

          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {result.student_name && (
              <div>
                <dt className="text-xs font-semibold text-slate-500">Student Name</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">{result.student_name}</dd>
              </div>
            )}
            {result.class_name && (
              <div>
                <dt className="text-xs font-semibold text-slate-500">Applied Class</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">{result.class_name}</dd>
              </div>
            )}
            {result.section_name && (
              <div>
                <dt className="text-xs font-semibold text-slate-500">Section</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">{result.section_name}</dd>
              </div>
            )}
            {result.apply_date && (
              <div>
                <dt className="text-xs font-semibold text-slate-500">Application Date</dt>
                <dd className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatDate(result.apply_date)}
                </dd>
              </div>
            )}
          </dl>

          {result.remarks && (
            <div className="mt-4 rounded-xl bg-white p-3.5 text-xs text-slate-600 border border-slate-200">
              <strong className="text-slate-800">Remarks: </strong>
              {result.remarks}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
