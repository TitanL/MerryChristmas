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
 * Seated 2x3 coordinates placing all 6 hexagonal blind boxes DEEPLY INSIDE the
 * emerald cardboard tray of `display-box-empty.png` (281x351), tucked cleanly
 * behind `display-box-front-lip.png` ("6 Kinds" lip + GLOW IN THE DARK badge + right wall)
 * to match the 6-Pack Display Box model sheet.
 */
const SLOT_POSITIONS: Array<{
  leftPct: number;
  topPct: number;
  widthPct: number;
  zIndex: number;
  row: 'back' | 'front';
  bounceDelaySec: number;
}> = [
  // Back row (tucked behind front row, right below header Smiskis)
  { leftPct: 28.5, topPct: 60.5, widthPct: 26.5, zIndex: 2, row: 'back', bounceDelaySec: 0.0 },
  { leftPct: 52.0, topPct: 62.2, widthPct: 26.5, zIndex: 2, row: 'back', bounceDelaySec: 0.35 },
  { leftPct: 75.0, topPct: 64.0, widthPct: 26.5, zIndex: 2, row: 'back', bounceDelaySec: 0.7 },
  // Front row (seated deeply behind the front "6 Kinds" lip & left badge)
  { leftPct: 19.8, topPct: 71.0, widthPct: 28.0, zIndex: 4, row: 'front', bounceDelaySec: 0.18 },
  { leftPct: 44.8, topPct: 73.2, widthPct: 28.0, zIndex: 4, row: 'front', bounceDelaySec: 0.52 },
  { leftPct: 69.5, topPct: 75.5, widthPct: 28.0, zIndex: 4, row: 'front', bounceDelaySec: 0.86 },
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
      className={`display-box display-box--${mode} ${
        isDeskClickable ? 'display-box--clickable' : ''
      } ${className}`}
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
      {/* Back layer: header card & hollow dark-green tray interior */}
      <img
        src={assetUrl('assets/props/display-box-empty.png')}
        alt=""
        className="display-box__back"
        draggable={false}
        decoding="async"
      />

      {/* Middle layer: 6 blind boxes physically seated inside the tray pocket */}
      <div className="display-box__slots">
        {SLOT_POSITIONS.map((pos, idx) => {
          const isPresent = remainingSlots[idx];
          if (!isPresent) return null;
          const isSelected = selectedSlot === idx;
          const canPick = mode === 'select' && selectedSlot === null;

          const slotStyle = {
            left: `${pos.leftPct}%`,
            top: `${pos.topPct}%`,
            width: `${pos.widthPct}%`,
            zIndex: isSelected ? 20 : pos.zIndex,
            ['--bounce-delay' as string]: `${pos.bounceDelaySec}s`,
          };

          // In desk mode, render non-interactive divs so clicks anywhere on the boxes bubble cleanly to the tray button!
          if (mode === 'desk') {
            return (
              <div
                key={idx}
                className={`display-box__slot display-box__slot--desk ${
                  pos.row === 'back' ? 'display-box__slot--back' : ''
                }`}
                style={slotStyle}
                aria-hidden="true"
              >
                <img
                  src={assetUrl('assets/props/blind-box-closed.png')}
                  alt=""
                  className="display-box__box-img"
                  draggable={false}
                  decoding="async"
                />
              </div>
            );
          }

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
              style={slotStyle}
              aria-label={`Select blind box ${idx + 1}`}
            >
              <img
                src={assetUrl('assets/props/blind-box-closed.png')}
                alt={`Smiski blind box ${idx + 1}`}
                className="display-box__box-img"
                draggable={false}
                decoding="async"
              />
            </button>
          );
        })}
      </div>

      {/* Front layer: green tray lip ("6 Kinds" + GLOW IN THE DARK badge + right angled side wall) */}
      <img
        src={assetUrl('assets/props/display-box-front-lip.png')}
        alt=""
        className="display-box__lip"
        draggable={false}
        decoding="async"
      />
    </div>
  );
}
