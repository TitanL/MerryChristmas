import { useRef, useState } from 'react';
import { assetUrl } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';

interface BlindBoxOpenStageProps {
  onBagClicked: () => void;
}

const DRAG_THRESHOLD_PX = 68;

export function BlindBoxOpenStage({ onBagClicked }: BlindBoxOpenStageProps) {
  const [openedFlaps, setOpenedFlaps] = useState(0); // 0, 1, 2, 3
  const [liveDragProgress, setLiveDragProgress] = useState(0); // 0..1 for active flap
  const [isDragging, setIsDragging] = useState(false);
  const [slidingAway, setSlidingAway] = useState(false);

  const dragStartY = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const allFlapsOpen = openedFlaps >= 3;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (allFlapsOpen || slidingAway) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    dragStartY.current = e.clientY;
    setIsDragging(true);
    setLiveDragProgress(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartY.current === null || allFlapsOpen) return;
    const deltaUp = dragStartY.current - e.clientY;
    const progress = Math.max(0, Math.min(1, deltaUp / DRAG_THRESHOLD_PX));
    setLiveDragProgress(progress);

    // Snap flap open immediately if dragged all the way up
    if (progress >= 0.96) {
      completeFlapOpen();
    }
  };

  const completeFlapOpen = () => {
    if (dragStartY.current === null) return;
    dragStartY.current = null;
    setIsDragging(false);
    setLiveDragProgress(0);

    setOpenedFlaps((prev) => {
      const next = Math.min(3, prev + 1);
      soundEngine.playFlapOpen(next);
      if (next === 3) {
        window.setTimeout(() => soundEngine.playBagPeek(), 220);
      }
      return next;
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (pointerIdRef.current === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
    if (liveDragProgress >= 0.52) {
      completeFlapOpen();
    } else {
      dragStartY.current = null;
      setIsDragging(false);
      setLiveDragProgress(0);
    }
  };

  const handleBagClick = () => {
    if (!allFlapsOpen || slidingAway) return;
    soundEngine.playBoxSelect();
    setSlidingAway(true);
    window.setTimeout(() => {
      onBagClicked();
    }, 420);
  };

  // Compute individual open ratios (0..1) for each of the 3 hexagonal top flaps
  const flap1 = openedFlaps >= 1 ? 1 : openedFlaps === 0 ? liveDragProgress : 0;
  const flap2 = openedFlaps >= 2 ? 1 : openedFlaps === 1 ? liveDragProgress : 0;
  const flap3 = openedFlaps >= 3 ? 1 : openedFlaps === 2 ? liveDragProgress : 0;

  return (
    <div
      className={`unbox-stage unbox-stage--box ${
        slidingAway ? 'unbox-stage--slide-out' : ''
      }`}
    >
      <div className="unbox-prompt">
        <h2 className="unbox-prompt__title">
          {allFlapsOpen ? 'Click the blind bag!' : 'Drag to open'}
        </h2>
        <div className="flap-pips" aria-label={`${openedFlaps} of 3 box flaps opened`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`flap-pip ${i < openedFlaps ? 'flap-pip--done' : ''} ${
                i === openedFlaps && !allFlapsOpen ? 'flap-pip--active' : ''
              }`}
            />
          ))}
          <span className="flap-pips__label">
            {allFlapsOpen ? 'All 3 flaps open!' : `Flap ${openedFlaps + 1} of 3`}
          </span>
        </div>
      </div>

      <div
        className={`hex-box-wrap ${isDragging ? 'hex-box-wrap--dragging' : ''} ${
          allFlapsOpen ? 'hex-box-wrap--open' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Curved upward drag hint arrow matching wireframe */}
        {!allFlapsOpen && (
          <svg
            className={`drag-curve-hint ${isDragging ? 'drag-curve-hint--hidden' : ''}`}
            viewBox="0 0 120 110"
            aria-hidden="true"
          >
            <path
              d="M 42 98 C 36 58, 52 28, 86 18"
              fill="none"
              stroke="#FFF7E2"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 72 11 L 90 17 L 78 33"
              fill="none"
              stroke="#FFF7E2"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Animated 2.5D cardboard flaps emerging from top of closed box during drags 1..3 */}
        {!allFlapsOpen && (
          <div className="hex-box-flaps" aria-hidden="true">
            {/* Dark hollow box interior peeks through as flaps lift */}
            <div
              className="hex-box-interior"
              style={{ opacity: Math.min(1, flap1 * 0.85 + flap2 * 0.25) }}
            />

            {/* Flap 1: Top-Back wide hexagonal flap */}
            <svg
              className="hex-flap hex-flap--back"
              viewBox="0 0 180 110"
              style={{
                opacity: flap1 > 0.02 ? 1 : 0,
                transform: `translateY(${(1 - flap1) * 42}px) scaleY(${0.15 + flap1 * 0.85}) rotateX(${(1 - flap1) * 65}deg)`,
              }}
            >
              <path
                d="M 38 104 L 54 34 L 74 10 L 138 10 L 154 34 L 144 104 Z"
                fill="#35945E"
                stroke="#3B2618"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <line
                x1="54"
                y1="38"
                x2="150"
                y2="38"
                stroke="#256E44"
                strokeWidth="4"
              />
            </svg>

            {/* Flap 2: Left angled cardboard flap */}
            <svg
              className="hex-flap hex-flap--left"
              viewBox="0 0 130 120"
              style={{
                opacity: flap2 > 0.02 ? 1 : 0,
                transform: `rotate(${(1 - flap2) * 58}deg) scale(${0.35 + flap2 * 0.65})`,
              }}
            >
              <path
                d="M 118 98 L 36 22 L 10 56 L 80 112 Z"
                fill="#399D64"
                stroke="#3B2618"
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </svg>

            {/* Flap 3: Right angled cardboard flap */}
            <svg
              className="hex-flap hex-flap--right"
              viewBox="0 0 130 120"
              style={{
                opacity: flap3 > 0.02 ? 1 : 0,
                transform: `rotate(${-(1 - flap3) * 58}deg) scale(${0.35 + flap3 * 0.65})`,
              }}
            >
              <path
                d="M 12 98 L 94 28 L 118 54 L 46 112 Z"
                fill="#318C58"
                stroke="#3B2618"
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}

        {/* Style (a) Closed Hexagonal Box (visible during drags 1..3) */}
        {!allFlapsOpen && (
          <img
            src={assetUrl('assets/props/blind-box-closed.png')}
            alt="Closed Smiski hexagonal blind box"
            className="hex-box-img hex-box-img--closed"
            style={{
              transform: isDragging
                ? `translateY(${-liveDragProgress * 8}px) scale(${1 + liveDragProgress * 0.02})`
                : undefined,
            }}
            draggable={false}
          />
        )}

        {/* Style (d) All 3 Flaps Open + Bouncing Clickable Foil Bag Peeking Out */}
        {allFlapsOpen && (
          <div className="hex-box-open-scene">
            <img
              src={assetUrl('assets/props/blind-box-open.png')}
              alt="Opened Smiski blind box with foil bag peeking out"
              className="hex-box-img hex-box-img--open"
              draggable={false}
            />
            <button
              type="button"
              className="peeking-bag-hotspot"
              onClick={handleBagClick}
              onMouseEnter={() => soundEngine.playHoverTick()}
              aria-label="Pull out foil blind bag"
            >
              <img
                src={assetUrl('assets/props/foil-bag-sealed.png')}
                alt="Yellow and silver SMISKI foil blind bag peeking out"
                className="peeking-bag-sprite"
                draggable={false}
              />
              <span className="peeking-bag-pill">Click bag!</span>
            </button>
          </div>
        )}
      </div>

      {!allFlapsOpen && (
        <p className="unbox-subhint">
          Drag upward on the box top to peel each cardboard flap
        </p>
      )}
    </div>
  );
}
