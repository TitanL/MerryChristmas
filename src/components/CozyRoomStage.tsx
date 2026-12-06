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
  { left: 10.6, top: 4.5, delay: 1.2 },
  { left: 14.3, top: 2.3, delay: 0.3 },
  { left: 21.8, top: 1.8, delay: 1.5 },
  { left: 26.2, top: 4.8, delay: 0.9 },
  { left: 30.8, top: 6.6, delay: 0.2 },
  { left: 35.8, top: 6.3, delay: 1.1 },
  { left: 40.3, top: 4.0, delay: 0.5 },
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
    const hash = (n: number) => {
      const x = Math.sin(n) * 43758.5453123;
      return x - Math.floor(x);
    };
    const flakes: Snowflake[] = [];
    for (let i = 0; i < 18; i++) {
      const r1 = hash(i * 127.1 + 311.7);
      const r2 = hash(i * 269.5 + 183.3);
      const r3 = hash(i * 419.2 + 71.9);
      flakes.push({
        id: i,
        leftPct: 4 + r1 * 92,
        sizePx: 2.8 + r2 * 3.8,
        durationSec: 6 + r3 * 6.5,
        delaySec: -(r2 * 12),
        driftPx: (r3 - 0.5) * 22,
        opacity: 0.48 + r1 * 0.42,
      });
    }
    return flakes;
  }, []);

  const remainingCount = remainingSlots.filter(Boolean).length;
  const isInteractiveHub = cameraMode === 'hub';

  return (
    <div
      className={`room-stage room-stage--${cameraMode} ${
        !isInteractiveHub ? 'room-stage--ambient-paused' : ''
      }`}
    >
      {/* Base 16:9 Cozy Illustrated Room */}
      <img
        src={assetUrl('assets/room-backdrop.jpg')}
        alt="Cozy Christmas room with snowy window, IKEA LUSTIGT shelf, desk, and fireplace"
        className="room-stage__backdrop"
        draggable={false}
        decoding="async"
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
        <div className="room-window-mullion-v" />
        <div className="room-window-mullion-h" />
      </div>

      {/* Lightweight GPU-Composited Ambient Lighting Overlays (opacity-only!) */}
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
              {/* GPU-composited phosphorescent glow-in-the-dark aura behind Smiski */}
              <span className="shelf-pair__glow" aria-hidden="true" />
              <img
                src={assetUrl(item.sprites.front)}
                alt={item.name}
                className="shelf-pair__smiski"
                draggable={false}
                decoding="async"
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

      {/* Center Desk Surface Layer: Scaled Display Box + Sliding Reveal of Red Envelope */}
      <div className="room-desk-layer">
        {/* Red Envelope Revealed Beside the Sliding Display Box */}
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
            decoding="async"
          />
        </button>

        {/* Compact Display Box on Desk (stays 100% below the shelf even when slid left!) */}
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

      {/* Lightweight GPU Warm Dim Scrim (zero backdrop-filter blur overhead!) */}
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
