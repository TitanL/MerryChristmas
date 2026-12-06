import { assetUrl } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';

interface DisplayBoxProps {
  /** Boolean array of length 6: true = still in tray, false = already opened */
  remainingSlots: boolean[];
  /** 'select' allows picking individual blind boxes; 'desk' sits on the desk */
  mode: 'select' | 'desk';
  /** Slot currently being lifted/selected */
  selectedSlot?: number | null;
  onSelectSlot?: (slotIndex: number) => void;
  onClickTray?: () => void;
  className?: string;
}

/**
 * Isometric 2x3 coordinates for the 6 hexagonal blind boxes nested inside
 * `display-box-empty.png` (281x351) behind `display-box-front-lip.png`.
 */
const SLOT_POSITIONS: Array<{
  leftPct: number;
  topPct: number;
  widthPct: number;
  zIndex: number;
  row: 'back' | 'front';
  bounceDelaySec: number;
}> = [
  // Back row (left -> middle -> right)
  { leftPct: 24.5, topPct: 45.0, widthPct: 27.0, zIndex: 2, row: 'back', bounceDelaySec: 0.0 },
  { leftPct: 47.5, topPct: 47.0, widthPct: 27.0, zIndex: 2, row: 'back', bounceDelaySec: 0.35 },
  { leftPct: 70.5, topPct: 49.0, widthPct: 27.0, zIndex: 2, row: 'back', bounceDelaySec: 0.7 },
  // Front row (left -> middle -> right)
  { leftPct: 16.5, topPct: 54.5, widthPct: 28.5, zIndex: 4, row: 'front', bounceDelaySec: 0.18 },
  { leftPct: 40.5, topPct: 57.5, widthPct: 28.5, zIndex: 4, row: 'front', bounceDelaySec: 0.52 },
  { leftPct: 64.5, topPct: 60.5, widthPct: 28.5, zIndex: 4, row: 'front', bounceDelaySec: 0.86 },
];

export function DisplayBox({
  remainingSlots,
  mode,
  selectedSlot = null,
  onSelectSlot,
  onClickTray,
  className = '',
}: DisplayBoxProps) {
  const remainingCount = remainingSlots.filter(Boolean).length;
  const isDeskClickable = mode === 'desk' && remainingCount > 0 && Boolean(onClickTray);

  return (
    <div
      className={`display-box display-box--${mode} ${isDeskClickable ? 'display-box--clickable' : ''} ${className}`}
      onClick={isDeskClickable ? onClickTray : undefined}
      role={isDeskClickable ? 'button' : undefined}
      tabIndex={isDeskClickable ? 0 : undefined}
      onKeyDown={
        isDeskClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClickTray?.();
              }
            }
          : undefined
      }
      aria-label={
        isDeskClickable
          ? `Open next blind box (${remainingCount} remaining)`
          : 'Smiski Christmas display box'
      }
    >
      {/* Back layer: header card & hollow emerald tray */}
      <img
        src={assetUrl('assets/props/display-box-empty.png')}
        alt=""
        className="display-box__back"
        draggable={false}
      />

      {/* Middle layer: 6 individual hexagonal blind boxes in a 2x3 grid */}
      <div className="display-box__slots">
        {SLOT_POSITIONS.map((pos, idx) => {
          const isPresent = remainingSlots[idx];
          if (!isPresent) return null;
          const isSelected = selectedSlot === idx;
          const canPick = mode === 'select' && selectedSlot === null;

          return (
            <button
              key={idx}
              type="button"
              disabled={!canPick}
              onClick={(e) => {
                if (!canPick) return;
                e.stopPropagation();
                onSelectSlot?.(idx);
              }}
              onMouseEnter={() => {
                if (canPick) soundEngine.playHoverTick();
              }}
              className={`display-box__slot ${canPick ? 'display-box__slot--interactive' : ''} ${
                isSelected ? 'display-box__slot--selected' : ''
              } ${pos.row === 'back' ? 'display-box__slot--back' : ''}`}
              style={{
                left: `${pos.leftPct}%`,
                top: `${pos.topPct}%`,
                width: `${pos.widthPct}%`,
                zIndex: isSelected ? 20 : pos.zIndex,
                ['--bounce-delay' as string]: `${pos.bounceDelaySec}s`,
              }}
              aria-label={`Select blind box ${idx + 1}`}
            >
              <img
                src={assetUrl('assets/props/blind-box-closed.png')}
                alt={`Smiski blind box ${idx + 1}`}
                className="display-box__box-img"
                draggable={false}
              />
            </button>
          );
        })}
      </div>

      {/* Front layer: green tray lip ("6 Kinds" + GLOW IN THE DARK badge + right side wall) */}
      <img
        src={assetUrl('assets/props/display-box-front-lip.png')}
        alt=""
        className="display-box__lip"
        draggable={false}
      />
    </div>
  );
}
