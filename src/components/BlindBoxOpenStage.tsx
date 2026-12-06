import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { HexBlindBoxModel } from './HexBlindBoxModel';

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

  const completeFlapOpen = () => {
    if (dragStartY.current === null) return;
    dragStartY.current = null;
    setIsDragging(false);
    setLiveDragProgress(0);

    setOpenedFlaps((prev) => {
      const next = Math.min(3, prev + 1);
      soundEngine.playFlapOpen(next);
      if (next === 3) {
        window.setTimeout(() => soundEngine.playBagPeek(), 200);
      }
      return next;
    });
  };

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

    if (progress >= 0.95) {
      completeFlapOpen();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (pointerIdRef.current === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // already released
      }
    }
    if (liveDragProgress >= 0.5) {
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
    }, 380);
  };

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

        <HexBlindBoxModel
          flap1={flap1}
          flap2={flap2}
          flap3={flap3}
          bagReady={allFlapsOpen}
          onClickBag={handleBagClick}
        />
      </div>

      {!allFlapsOpen && (
        <p className="unbox-subhint">
          Drag upward on the box top to peel each cardboard flap
        </p>
      )}
    </div>
  );
}
