import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Images, Play, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { formatDate, isVideoUrl, stripHtml } from '../utils/formatters';
import SeoHead from '../components/SeoHead';
import SmartImage from '../components/SmartImage';
import SyncEmptyState, { SectionSkeleton } from '../components/SyncEmptyState';

export default function GalleryPage() {
  const { sections, isLoading, isSynced } = useCms();
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [mediaIdx, setMediaIdx] = useState(0);

  const albums = useMemo(
    () => (Array.isArray(sections.gallery) ? sections.gallery : []),
    [sections.gallery]
  );

  const albumItems = useMemo(() => {
    if (!activeAlbum) return [];
    const list = Array.isArray(activeAlbum.images_url) ? activeAlbum.images_url : [];
    if (list.length > 0) return list;
    return activeAlbum.thumb_image_url ? [activeAlbum.thumb_image_url] : [];
  }, [activeAlbum]);

  const closeModal = useCallback(() => {
    setActiveAlbum(null);
    setMediaIdx(0);
  }, []);

  const prevMedia = useCallback(() => {
    if (albumItems.length <= 1) return;
    setMediaIdx((prev) => (prev - 1 + albumItems.length) % albumItems.length);
  }, [albumItems.length]);

  const nextMedia = useCallback(() => {
    if (albumItems.length <= 1) return;
    setMediaIdx((prev) => (prev + 1) % albumItems.length);
  }, [albumItems.length]);

  useEffect(() => {
    if (!activeAlbum) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') prevMedia();
      if (e.key === 'ArrowRight') nextMedia();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAlbum, closeModal, prevMedia, nextMedia]);

  return (
    <>
      <SeoHead
        title="Photo & Video Gallery"
        description="Campus events, celebrations, academic activities, and sports gallery of M. G. SENIOR SECONDARY SCHOOL."
      />

      <section className="bg-emerald-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Images className="h-4 w-4" />
            Campus Moments
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold">
            Photo &amp; Video Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-100">
            Explore school events, cultural celebrations, science exhibitions, and student milestones.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? (
          <SectionSkeleton cards={6} />
        ) : !isSynced || albums.length === 0 ? (
          <SyncEmptyState
            title="Gallery albums syncing soon"
            description="Photo and video albums will appear here automatically once synced locally to /cms-sync/bundle.json."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => {
              const items = Array.isArray(album.images_url) ? album.images_url : [];
              const count = items.length || (album.thumb_image_url ? 1 : 0);
              return (
                <button
                  key={album.id || album.alias || album.title}
                  type="button"
                  onClick={() => {
                    setActiveAlbum(album);
                    setMediaIdx(0);
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                    <SmartImage
                      src={album.thumb_image_url || items[0]}
                      alt={album.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                      {count} {count === 1 ? 'Item' : 'Items'}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    {album.date && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(album.date)}
                      </span>
                    )}
                    <h2 className="mt-1.5 font-sans text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                      {album.title}
                    </h2>
                    {album.description && (
                      <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                        {stripHtml(album.description)}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {activeAlbum && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 p-4 text-white"
          onClick={closeModal}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold">{activeAlbum.title}</h3>
              {albumItems.length > 0 && (
                <p className="text-xs text-slate-300">
                  Item {mediaIdx + 1} of {albumItems.length}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close gallery lightbox"
              className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div
            className="relative mx-auto flex flex-1 w-full max-w-6xl items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {albumItems[mediaIdx] &&
              (isVideoUrl(albumItems[mediaIdx]) ? (
                <video
                  src={albumItems[mediaIdx]}
                  controls
                  autoPlay
                  className="max-h-[70vh] max-w-full rounded-xl bg-black"
                />
              ) : (
                <SmartImage
                  src={albumItems[mediaIdx]}
                  alt={`${activeAlbum.title} - ${mediaIdx + 1}`}
                  loading="eager"
                  className="max-h-[70vh] max-w-full rounded-xl object-contain"
                />
              ))}

            {albumItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevMedia}
                  aria-label="Previous media"
                  className="absolute left-2 rounded-full bg-black/60 p-3 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={nextMedia}
                  aria-label="Next media"
                  className="absolute right-2 rounded-full bg-black/60 p-3 text-white hover:bg-black/80"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {albumItems.length > 1 && (
            <div
              className="mx-auto mt-4 flex w-full max-w-5xl gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {albumItems.map((itemUrl, idx) => (
                <button
                  key={`${itemUrl}-${idx}`}
                  type="button"
                  onClick={() => setMediaIdx(idx)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    idx === mediaIdx ? 'border-amber-400 opacity-100' : 'border-transparent opacity-60 hover:opacity-90'
                  }`}
                >
                  {isVideoUrl(itemUrl) ? (
                    <div className="flex h-full w-full items-center justify-center bg-slate-800">
                      <Play className="h-5 w-5 text-white" />
                    </div>
                  ) : (
                    <SmartImage src={itemUrl} alt="" className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
