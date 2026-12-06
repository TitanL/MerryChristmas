import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface EnvelopeStageProps {
  onOpened: () => void;
  onBackToShelf: () => void;
}

const FLAP_DRAG_PX = 105;

export function EnvelopeStage({ onOpened, onBackToShelf }: EnvelopeStageProps) {
  const [dragProgress, setDragProgress] = useState(0); // 0..1
  const [isDragging, setIsDragging] = useState(false);
  const [phase, setPhase] = useState<'closed' | 'opening' | 'letter-out'>('closed');

  const startYRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'closed') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startYRef.current === null || phase !== 'closed') return;
    const deltaUp = startYRef.current - e.clientY;
    const next = Math.max(0, Math.min(1, deltaUp / FLAP_DRAG_PX));
    setDragProgress(next);
    if (next >= 0.92) {
      finishOpen();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging || phase !== 'closed') return;
    setIsDragging(false);
    startYRef.current = null;
    if (dragProgress >= 0.5) {
      finishOpen();
    } else {
      setDragProgress(0);
    }
  };

  const finishOpen = () => {
    if (phase !== 'closed') return;
    setIsDragging(false);
    setDragProgress(1);
    setPhase('opening');
    soundEngine.playPaperUnfold();

    window.setTimeout(() => {
      setPhase('letter-out');
    }, 360);

    window.setTimeout(() => {
      onOpened();
    }, 1020);
  };

  const flapAngleDeg = phase === 'closed' ? dragProgress * 175 : 180;

  return (
    <div className={`envelope-stage envelope-stage--${phase}`}>
      <div className="unbox-prompt">
        <h2 className="unbox-prompt__title">
          {phase === 'closed' ? 'Drag flap up to open' : 'Opening your letter...'}
        </h2>
      </div>

      <div
        className={`red-envelope-interactive ${
          isDragging ? 'red-envelope-interactive--dragging' : ''
        } ${phase !== 'closed' ? 'red-envelope-interactive--opened' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Subtle upward drag hint arrow */}
        {phase === 'closed' && !isDragging && (
          <svg
            className="envelope-drag-hint"
            viewBox="0 0 80 76"
            aria-hidden="true"
          >
            <path
              d="M 40 66 L 40 16"
              fill="none"
              stroke="#FFF7E2"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 26 28 L 40 13 L 54 28"
              fill="none"
              stroke="#FFF7E2"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* Back pocket interior */}
        <div className="env-back" />

        {/* Folded cream letter nested inside that slides upward once opened */}
        <div
          className={`env-letter-slip ${
            phase === 'letter-out' ? 'env-letter-slip--sliding' : ''
          }`}
        >
          <div className="env-letter-slip__fold-line" />
          <span className="env-letter-slip__peek-text">Merry Christmas</span>
        </div>

        {/* Front lower envelope flaps (left, right, bottom triangle) matching approved thick-outline style */}
        <svg
          className="env-front-svg"
          viewBox="0 0 420 276"
          aria-hidden="true"
        >
          {/* Left side flap */}
          <path
            d="M 6 10 L 182 142 L 6 268 Z"
            fill="#AE352F"
            stroke="#3B2618"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Right side flap */}
          <path
            d="M 414 10 L 238 142 L 414 268 Z"
            fill="#A6302B"
            stroke="#3B2618"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          {/* Bottom flap */}
          <path
            d="M 8 270 L 184 134 Q 210 116 236 134 L 412 270 Z"
            fill="#BE3D36"
            stroke="#3B2618"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        </svg>

        {/* Top Draggable Triangular Flap (gently curls in idle, tracks drag 0..180deg!) */}
        <div
          className={`env-top-flap-pivot ${
            phase === 'closed' && !isDragging ? 'env-top-flap-pivot--curling' : ''
          }`}
          style={{
            transform: isDragging || phase !== 'closed'
              ? `rotateX(${flapAngleDeg}deg)`
              : undefined,
            zIndex: flapAngleDeg > 90 ? 1 : 6,
          }}
        >
          <svg
            className="env-top-flap-svg"
            viewBox="0 0 420 176"
            aria-hidden="true"
          >
            <path
              d="M 8 8 L 412 8 Q 412 28 392 44 L 234 158 Q 210 174 186 158 L 28 44 Q 8 28 8 8 Z"
              fill={flapAngleDeg > 90 ? '#8E2823' : '#C6413A'}
              stroke="#3B2618"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {flapAngleDeg <= 90 && (
              <path
                d="M 188 140 Q 210 156 232 140"
                fill="none"
                stroke="#DF6B63"
                strokeWidth="5"
                strokeLinecap="round"
                opacity="0.7"
              />
            )}
          </svg>
        </div>
      </div>

      {phase === 'closed' && (
        <div className="envelope-footer">
          <p className="unbox-subhint">
            Grab the curled red flap and drag upward to pull out the letter
          </p>
          <button
            type="button"
            className="cozy-btn cozy-btn--ghost"
            onClick={() => {
              soundEngine.playHoverTick();
              onBackToShelf();
            }}
          >
            Back to Shelf
          </button>
        </div>
      )}
    </div>
  );
}
