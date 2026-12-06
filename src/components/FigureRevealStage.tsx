import { useState } from 'react';
import { assetUrl, type SmiskiCardItem } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { PolaroidCard } from './PolaroidCard';

type AngleKey = 'front' | 'side' | 'back';

interface FigureRevealStageProps {
  item: SmiskiCardItem;
  isRevisit: boolean;
  onDone: () => void;
  onOpenLightbox: (image: string, caption?: string) => void;
}

const ANGLES: Array<{ key: AngleKey; label: string }> = [
  { key: 'front', label: 'Front' },
  { key: 'side', label: '3/4' },
  { key: 'back', label: 'Back' },
];

export function FigureRevealStage({
  item,
  isRevisit,
  onDone,
  onOpenLightbox,
}: FigureRevealStageProps) {
  const [angle, setAngle] = useState<AngleKey>('front');

  const spriteSrc = item.sprites[angle];

  return (
    <div className="reveal-stage">
      {/* Smiski Title & Rare Secret Sparkle Badge */}
      <div className="reveal-header">
        {item.isSecret && (
          <div className="secret-badge" aria-label="Rare Secret Figure">
            <span>★</span> SECRET PULL! <span>★</span>
          </div>
        )}
        <h2 className="reveal-header__name">{item.name}</h2>
        <p className="reveal-header__sub">{item.subtitle}</p>
      </div>

      {/* Main Focal Duo: Glowing Smiski Figurine + Tilted Polaroid Photo */}
      <div className="reveal-duo">
        <div className="reveal-smiski-col">
          <div
            className={`reveal-smiski-frame ${
              item.isSecret ? 'reveal-smiski-frame--secret' : ''
            }`}
          >
            {item.isSecret && (
              <div className="secret-aura-stars" aria-hidden="true">
                <span className="s-star s-star-1">✦</span>
                <span className="s-star s-star-2">★</span>
                <span className="s-star s-star-3">✧</span>
              </div>
            )}
            <img
              key={angle}
              src={assetUrl(spriteSrc)}
              alt={`${item.name} (${angle} view)`}
              className={`reveal-smiski-img ${
                item.id === 'reindeer' ? 'reveal-smiski-img--wide' : ''
              }`}
              draggable={false}
            />
          </div>

          {/* Subtle turnaround viewer showcasing Front / 3/4 / Back from model sheet */}
          <div className="angle-switcher" role="group" aria-label="Turn Smiski angle">
            {ANGLES.map((a) => (
              <button
                key={a.key}
                type="button"
                className={`angle-btn ${angle === a.key ? 'angle-btn--active' : ''}`}
                onClick={() => {
                  soundEngine.playHoverTick();
                  setAngle(a.key);
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tilted Polaroid Photo (click to enlarge) */}
        <div className="reveal-polaroid-col">
          <PolaroidCard
            image={item.polaroid.image}
            caption={item.polaroid.caption}
            tiltDeg={item.polaroid.tiltDeg}
            size="large"
            onClick={() => {
              soundEngine.playHoverTick();
              onOpenLightbox(item.polaroid.image, item.polaroid.caption);
            }}
          />
          <span className="reveal-polaroid-hint">Click photo to enlarge</span>
        </div>
      </div>

      {/* Done! Button (matching wireframe) */}
      <div className="reveal-footer">
        <button
          type="button"
          className="cozy-btn cozy-btn--primary"
          onClick={() => {
            soundEngine.playHoverTick();
            onDone();
          }}
        >
          {isRevisit ? 'Back to Shelf' : 'Done!'}
        </button>
      </div>
    </div>
  );
}
