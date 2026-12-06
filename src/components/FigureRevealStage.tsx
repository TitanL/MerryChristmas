import { assetUrl, type SmiskiCardItem } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { PolaroidCard } from './PolaroidCard';

interface FigureRevealStageProps {
  item: SmiskiCardItem;
  isRevisit: boolean;
  onDone: () => void;
  onOpenLightbox: (image: string, caption?: string) => void;
}

export function FigureRevealStage({
  item,
  isRevisit,
  onDone,
  onOpenLightbox,
}: FigureRevealStageProps) {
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

      {/* Main Focal Duo: Large Front-View Smiski Figurine + Tilted Polaroid Photo */}
      <div className="reveal-duo">
        <div className="reveal-smiski-col">
          <div
            className={`reveal-smiski-frame ${
              item.isSecret ? 'reveal-smiski-frame--secret' : ''
            }`}
          >
            <div className="reveal-smiski-halo" aria-hidden="true" />
            {item.isSecret && (
              <div className="secret-aura-stars" aria-hidden="true">
                <span className="s-star s-star-1">✦</span>
                <span className="s-star s-star-2">★</span>
                <span className="s-star s-star-3">✧</span>
              </div>
            )}
            <img
              src={assetUrl(item.sprites.front)}
              alt={item.name}
              className={`reveal-smiski-img ${
                item.id === 'reindeer' ? 'reveal-smiski-img--wide' : ''
              }`}
              draggable={false}
            />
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

      {/* Done! Button */}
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
