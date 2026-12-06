import { useEffect } from 'react';
import { assetUrl } from '../data/cardContent';

interface PhotoLightboxProps {
  image: string;
  caption?: string;
  onClose: () => void;
}

export function PhotoLightbox({ image, caption, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={caption || 'Enlarged Polaroid photo'}
    >
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close enlarged photo"
        >
          ✕
        </button>
        <div className="lightbox-photo-wrap">
          <img
            src={assetUrl(image)}
            alt={caption || 'Christmas memory'}
            className="lightbox-img"
          />
        </div>
        {caption && <p className="lightbox-caption">{caption}</p>}
      </div>
    </div>
  );
}
