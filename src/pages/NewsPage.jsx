import { useMemo, useState } from 'react';
import { Bell, Calendar, Download, ExternalLink, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { formatDate, safeHtmlContent, stripHtml } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';
import SyncEmptyState, { SectionSkeleton } from '../components/SyncEmptyState';

export default function NewsPage() {
  const { sections, isLoading, isSynced } = useCms();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedNotice, setSelectedNotice] = useState(null);

  const notices = useMemo(() => {
    const raw = Array.isArray(sections.news) ? sections.news : [];
    return raw.filter(
      (n) => n && (n.show_web === undefined || n.show_web === 1 || n.show_web === true || n.show_web === '1')
    );
  }, [sections.news]);

  const filteredNotices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((item) => {
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        stripHtml(item.description || '').toLowerCase().includes(q);
      const itemDate = String(item.date || '').slice(0, 10);
      const matchesDate = !dateFilter || itemDate === dateFilter || itemDate.startsWith(dateFilter);
      return matchesQuery && matchesDate;
    });
  }, [notices, search, dateFilter]);

  return (
    <>
      <SeoHead
        title="Notices & Announcements"
        description="Official notices, circulars, schedules, and announcements from M. G. SENIOR SECONDARY SCHOOL."
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Bell className="h-4 w-4" />
            Official Circulars
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            Notices &amp; Announcements
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            Stay updated with school circulars, exam notifications, holiday lists, and official attachments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Search & Date Filters */}
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices by title or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by date"
                className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            {(search || dateFilter) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDateFilter('');
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <SectionSkeleton cards={6} />
        ) : !isSynced || notices.length === 0 ? (
          <SyncEmptyState
            title="Content syncing soon"
            description="School notices and announcements will appear here once /cms-sync/bundle.json is synced."
          />
        ) : filteredNotices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              No notices matched your current search or date filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNotices.map((item) => {
              const linkHref = item.attachment_link || item.action_url;
              return (
                <article
                  key={item.id || item.alias || item.title}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
                >
                  {item.image_url && (
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      className="h-48 w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    {item.date && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(item.date)}
                      </span>
                    )}
                    <h2 className="mt-2 font-sans text-lg font-bold text-slate-900">{item.title}</h2>
                    <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-4">
                      {stripHtml(item.description)}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setSelectedNotice(item)}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        View Full Notice →
                      </button>

                      {item.attachment_type === 'file' && item.attachment_file_url && (
                        <a
                          href={item.attachment_file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>{item.attachment_name || 'Download File'}</span>
                        </a>
                      )}

                      {item.attachment_type === 'link' && linkHref && (
                        <a
                          href={linkHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>{item.attachment_name || 'Open Link'}</span>
                        </a>
                      )}

                      {item.attachment_type !== 'file' &&
                        item.attachment_type !== 'link' &&
                        item.action_url && (
                          <a
                            href={item.action_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200 transition"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </a>
                        )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Notice Detail Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                {selectedNotice.date && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {formatDate(selectedNotice.date)}
                  </p>
                )}
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {selectedNotice.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                aria-label="Close notice"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedNotice.image_url && (
              <SmartImage
                src={selectedNotice.image_url}
                alt={selectedNotice.title}
                className="mt-4 max-h-72 w-full rounded-xl object-cover"
              />
            )}

            <div
              className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: safeHtmlContent(selectedNotice.description) }}
            />

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              {selectedNotice.attachment_type === 'file' && selectedNotice.attachment_file_url && (
                <a
                  href={selectedNotice.attachment_file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  <Download className="h-4 w-4" />
                  <span>{selectedNotice.attachment_name || 'Download Attachment'}</span>
                </a>
              )}
              {selectedNotice.attachment_type === 'link' &&
                (selectedNotice.attachment_link || selectedNotice.action_url) && (
                  <a
                    href={selectedNotice.attachment_link || selectedNotice.action_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Open External Link</span>
                  </a>
                )}
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
