import { RefreshCw, Sparkles } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function SyncEmptyState({
  title = 'Content syncing soon',
  description = 'This section loads exclusively from locally synced school records (/cms-sync/bundle.json). Content will appear automatically once the school CMS sync completes.',
  compact = false
}) {
  const { reload, isLoading } = useCms();

  return (
    <div
      className={`rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 text-center ${
        compact ? 'p-6' : 'p-10 sm:p-14'
      }`}
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <Sparkles className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">{description}</p>
      <button
        type="button"
        onClick={reload}
        disabled={isLoading}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 shadow-xs transition hover:bg-emerald-50 disabled:opacity-50"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        Check Local Cache
      </button>
    </div>
  );
}

export function SectionSkeleton({ cards = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="mb-4 h-40 w-full rounded-xl bg-slate-200" />
          <div className="mb-2 h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
