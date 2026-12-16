import { useEffect, useState } from 'react';
import { GraduationCap, Image as ImageIcon, User } from 'lucide-react';

export default function SmartImage({
  src,
  alt,
  className = '',
  fallbackType = 'image', // 'image' | 'person' | 'logo'
  initials = '',
  loading = 'lazy'
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (fallbackType === 'person') {
      const letters = (initials || alt || 'MG')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');
      return (
        <div
          className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-800 ${className}`}
          aria-label={alt || 'Profile placeholder'}
        >
          {letters ? (
            <span className="text-2xl font-bold tracking-wider">{letters}</span>
          ) : (
            <User className="h-10 w-10 text-emerald-700/70" />
          )}
        </div>
      );
    }

    if (fallbackType === 'logo') {
      return (
        <div
          className={`flex items-center justify-center rounded-full bg-emerald-700 text-white ${className}`}
          aria-label={alt || 'School Logo'}
        >
          <GraduationCap className="h-6 w-6" />
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${className}`}
        aria-label={alt || 'Image placeholder'}
      >
        <ImageIcon className="h-8 w-8 mb-1 opacity-60" />
        <span className="text-xs font-medium">No Image</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
