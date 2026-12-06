import { useEffect, useState } from 'react';
import {
  assetUrl,
  CHRISTMAS_LETTER,
  EXTRA_COLLAGE_PHOTOS,
  type SmiskiCardItem,
} from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { PolaroidCard } from './PolaroidCard';

interface LetterStageProps {
  items: SmiskiCardItem[];
  onBackToShelf: () => void;
  onOpenLightbox: (image: string, caption?: string) => void;
}

/** Curated organic scatter coordinates for the dimmed drifting background photo collage */
const COLLAGE_SLOTS = [
  { left: 4, top: 6, rot: -12, delay: 0.0, dur: 11 },
  { left: 82, top: 7, rot: 10, delay: 1.4, dur: 12.5 },
  { left: 10, top: 44, rot: 7, delay: 2.2, dur: 13 },
  { left: 84, top: 42, rot: -9, delay: 0.8, dur: 11.5 },
  { left: 5, top: 74, rot: -6, delay: 1.9, dur: 12 },
  { left: 80, top: 73, rot: 11, delay: 0.4, dur: 13.5 },
  { left: 26, top: 8, rot: 5, delay: 2.8, dur: 14 },
  { left: 66, top: 78, rot: -8, delay: 1.1, dur: 12.2 },
];

const LEFT_TILTS = [-10, -7, -11];
const RIGHT_TILTS = [8, 6, 9];

export function LetterStage({
  items,
  onBackToShelf,
  onOpenLightbox,
}: LetterStageProps) {
  const [unfolded, setUnfolded] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setUnfolded(true);
    }, 120);
    return () => window.clearTimeout(t);
  }, []);

  const leftItems = items.slice(0, 3);
  const rightItems = items.slice(3, 6);

  return (
    <div className={`letter-stage ${unfolded ? 'letter-stage--unfolded' : ''}`}>
      {/* Dimmed, gently drifting background collage of extra photos */}
      <div className="letter-bg-collage" aria-hidden="true">
        {EXTRA_COLLAGE_PHOTOS.map((photoPath, idx) => {
          const slot = COLLAGE_SLOTS[idx % COLLAGE_SLOTS.length];
          return (
            <div
              key={`${photoPath}-${idx}`}
              className="collage-tile"
              style={{
                left: `${slot.left}%`,
                top: `${slot.top}%`,
                ['--rot' as string]: `${slot.rot}deg`,
                animationDelay: `${slot.delay}s`,
                animationDuration: `${slot.dur}s`,
              }}
            >
              <img
                src={assetUrl(photoPath)}
                alt=""
                className="collage-tile__img"
                draggable={false}
              />
            </div>
          );
        })}
        <div className="letter-bg-dim" />
      </div>

      {/* Center composition: 3 Left Polaroids + Unfolding Cream Letter + 3 Right Polaroids */}
      <div className="letter-layout">
        {/* Left column of 3 Polaroids */}
        <div className="letter-side-col letter-side-col--left">
          {leftItems.map((item, idx) => (
            <div
              key={item.id}
              className="letter-polaroid-slot"
              style={{ transitionDelay: `${260 + idx * 90}ms` }}
            >
              <PolaroidCard
                image={item.polaroid.image}
                caption={item.polaroid.caption}
                tiltDeg={LEFT_TILTS[idx]}
                size="medium"
                onClick={() => {
                  soundEngine.playHoverTick();
                  onOpenLightbox(item.polaroid.image, item.polaroid.caption);
                }}
              />
            </div>
          ))}
        </div>

        {/* Center Unfolding Christmas Letter Stationery */}
        <article className="letter-paper" aria-label="Christmas letter">
          <div className="letter-paper__crease" aria-hidden="true" />
          <header className="letter-paper__header">
            <h1 className="letter-paper__greeting">{CHRISTMAS_LETTER.greeting}</h1>
            <div className="letter-paper__ornament" aria-hidden="true">
              ✦ ❅ ✦
            </div>
          </header>

          <div className="letter-paper__body">
            {CHRISTMAS_LETTER.paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <footer className="letter-paper__footer">
            <p className="letter-paper__signature">{CHRISTMAS_LETTER.signature}</p>
          </footer>
        </article>

        {/* Right column of 3 Polaroids */}
        <div className="letter-side-col letter-side-col--right">
          {rightItems.map((item, idx) => (
            <div
              key={item.id}
              className="letter-polaroid-slot"
              style={{ transitionDelay: `${300 + idx * 90}ms` }}
            >
              <PolaroidCard
                image={item.polaroid.image}
                caption={item.polaroid.caption}
                tiltDeg={RIGHT_TILTS[idx]}
                size="medium"
                onClick={() => {
                  soundEngine.playHoverTick();
                  onOpenLightbox(item.polaroid.image, item.polaroid.caption);
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Discreet Back to Shelf button */}
      <div className="letter-actions">
        <button
          type="button"
          className="cozy-btn cozy-btn--ghost"
          onClick={() => {
            soundEngine.playHoverTick();
            onBackToShelf();
          }}
        >
          ← Back to Shelf
        </button>
      </div>
    </div>
  );
}
