import { useMemo } from 'react';
import { assetUrl, type SmiskiCardItem } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { DisplayBox } from './DisplayBox';
import { PolaroidCard } from './PolaroidCard';

export type SceneCameraMode = 'hub' | 'focus-desk' | 'focus-overlay';

interface CozyRoomStageProps {
  cameraMode: SceneCameraMode;
  placedItems: SmiskiCardItem[];
  newlyPlacedId: string | null;
  remainingSlots: boolean[];
  showDeskDisplayBox: boolean;
  envelopeRevealed: boolean;
  onClickDeskDisplayBox: () => void;
  onClickShelfItem: (item: SmiskiCardItem) => void;
  onClickEnvelope: () => void;
}

interface Snowflake {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  opacity: number;
}

const FAIRY_LIGHTS = [
  { left: 4.0, top: 8.0, delay: 0.0 },
  { left: 7.4, top: 6.2, delay: 0.6 },
  { left: 10.6, top: 4.5, delay: 1.2 },
  { left: 14.3, top: 2.3, delay: 0.3 },
  { left: 21.8, top: 1.8, delay: 1.5 },
  { left: 26.2, top: 4.8, delay: 0.9 },
  { left: 30.8, top: 6.6, delay: 0.2 },
  { left: 35.8, top: 6.3, delay: 1.1 },
  { left: 40.3, top: 4.0, delay: 0.5 },
  { left: 2.1, top: 16.5, delay: 1.4 },
  { left: 32.3, top: 23.0, delay: 0.7 },
];

export function CozyRoomStage({
  cameraMode,
  placedItems,
  newlyPlacedId,
  remainingSlots,
  showDeskDisplayBox,
  envelopeRevealed,
  onClickDeskDisplayBox,
  onClickShelfItem,
  onClickEnvelope,
}: CozyRoomStageProps) {
  const snowflakes = useMemo<Snowflake[]>(() => {
    const flakes: Snowflake[] = [];
    for (let i = 0; i < 34; i++) {
      // Deterministic pseudo-random distribution so flakes look organic without re-seeding
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 4253 + 17389) % 233280) / 233280;
      const r3 = ((i * 7919 + 31337) % 233280) / 233280;
      flakes.push({
        id: i,
        leftPct: r1 * 100,
        sizePx: 2.5 + r2 * 4.5,
        durationSec: 5.5 + r3 * 6.5,
        delaySec: -(r2 * 10),
        driftPx: (r1 - 0.5) * 24,
        opacity: 0.45 + r3 * 0.45,
      });
    }
    return flakes;
  }, []);

  const remainingCount = remainingSlots.filter(Boolean).length;
  const isInteractiveHub = cameraMode === 'hub';

  return (
    <div className={`room-stage room-stage--${cameraMode}`}>
      {/* Base 16:9 Cozy Illustrated Room */}
      <img
        src={assetUrl('assets/room-backdrop.jpg')}
        alt="Cozy Christmas room with snowy window, IKEA LUSTIGT shelf, desk, and fireplace"
        className="room-stage__backdrop"
        draggable={false}
      />

      {/* Animated Falling Snow Masked Strictly Inside Left Window Glass */}
      <div className="room-window-snow" aria-hidden="true">
        {snowflakes.map((f) => (
          <span
            key={f.id}
            className="room-snowflake"
            style={{
              left: `${f.leftPct}%`,
              width: `${f.sizePx}px`,
              height: `${f.sizePx}px`,
              opacity: f.opacity,
              animationDuration: `${f.durationSec}s`,
              animationDelay: `${f.delaySec}s`,
              ['--drift' as string]: `${f.driftPx}px`,
            }}
          />
        ))}
        {/* Subtle wooden crossbars mask so snowflakes pass BEHIND the window mullions */}
        <div className="room-window-mullion-v" />
        <div className="room-window-mullion-h" />
      </div>

      {/* Warm Ambient Lighting Overlays: Fireplace Flicker, Lamp Halo, Fairy Twinkle */}
      <div className="room-fireplace-glow" aria-hidden="true" />
      <div className="room-lamp-glow" aria-hidden="true" />
      <div className="room-fairy-lights" aria-hidden="true">
        {FAIRY_LIGHTS.map((light, i) => (
          <span
            key={i}
            className="room-fairy-spark"
            style={{
              left: `${light.left}%`,
              top: `${light.top}%`,
              animationDelay: `${light.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Placed Smiskis + Mini Polaroids on the IKEA LUSTIGT Birch Wall Shelf */}
      <div className="room-shelf-layer">
        {placedItems.map((item) => {
          const isNew = newlyPlacedId === item.id;
          const scale = item.shelfSpot.figureScale ?? 1;
          return (
            <button
              key={item.id}
              type="button"
              className={`shelf-pair ${isNew ? 'shelf-pair--arriving' : ''} ${
                item.isSecret ? 'shelf-pair--secret' : ''
              }`}
              style={{
                left: `${item.shelfSpot.leftPct}%`,
                top: `${item.shelfSpot.bottomSurfacePct}%`,
                ['--fig-scale' as string]: scale,
              }}
              onClick={() => {
                if (!isInteractiveHub) return;
                soundEngine.playHoverTick();
                onClickShelfItem(item);
              }}
              onMouseEnter={() => {
                if (isInteractiveHub) soundEngine.playHoverTick();
              }}
              disabled={!isInteractiveHub}
              aria-label={`View ${item.name} and Polaroid photo`}
              title={`Click to admire ${item.name}`}
            >
              <img
                src={assetUrl(item.sprites.front)}
                alt={item.name}
                className="shelf-pair__smiski"
                draggable={false}
              />
              <PolaroidCard
                image={item.polaroid.image}
                tiltDeg={item.shelfSpot.polaroidTiltDeg}
                size="mini"
                className="shelf-pair__polaroid"
              />
            </button>
          );
        })}
      </div>

      {/* Center Desk Surface Layer: Display Box + Sliding Reveal of Red Envelope */}
      <div className="room-desk-layer">
        {/* Red Envelope Revealed Underneath / Beside the Sliding Display Box */}
        <button
          type="button"
          className={`desk-envelope ${envelopeRevealed ? 'desk-envelope--visible' : ''}`}
          onClick={() => {
            if (!envelopeRevealed || !isInteractiveHub) return;
            soundEngine.playPaperUnfold();
            onClickEnvelope();
          }}
          onMouseEnter={() => {
            if (envelopeRevealed && isInteractiveHub) soundEngine.playHoverTick();
          }}
          disabled={!envelopeRevealed || !isInteractiveHub}
          aria-label="Open Christmas letter envelope"
        >
          <span className="desk-envelope__hint">Open me!</span>
          <img
            src={assetUrl('assets/props/envelope-closed.png')}
            alt="Red Christmas envelope"
            className="desk-envelope__img"
            draggable={false}
          />
        </button>

        {/* Display Box on Desk (slides left when all 6 boxes are opened!) */}
        {showDeskDisplayBox && (
          <div
            className={`desk-display-wrap ${
              envelopeRevealed ? 'desk-display-wrap--slid' : ''
            }`}
          >
            {isInteractiveHub && remainingCount > 0 && (
              <div className="desk-display-hint">
                Click to open next ({remainingCount} left)
              </div>
            )}
            <DisplayBox
              remainingSlots={remainingSlots}
              mode="desk"
              onClickTray={
                isInteractiveHub && remainingCount > 0
                  ? onClickDeskDisplayBox
                  : undefined
              }
            />
          </div>
        )}
      </div>

      {/* Soft Warm Dimming Curtain When Focal Overlays Are Active */}
      <div
        className={`room-dim-scrim ${
          cameraMode === 'focus-overlay'
            ? 'room-dim-scrim--active'
            : cameraMode === 'focus-desk'
              ? 'room-dim-scrim--soft'
              : ''
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
