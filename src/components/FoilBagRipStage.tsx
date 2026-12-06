import { useRef, useState } from 'react';
import { assetUrl, type SmiskiCardItem } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { FoilBagModel } from './FoilBagModel';
import { PolaroidCard } from './PolaroidCard';

interface FoilBagRipStageProps {
  item: SmiskiCardItem;
  onRipFinished: () => void;
}

const FULL_RIP_PX = 210;

export function FoilBagRipStage({ item, onRipFinished }: FoilBagRipStageProps) {
  const [tearProgress, setTearProgress] = useState(0); // 0..1 scrubbable!
  const [isDragging, setIsDragging] = useState(false);
  const [ripDir, setRipDir] = useState<1 | -1>(1);
  const [phase, setPhase] = useState<'ripping' | 'popping' | 'exiting'>('ripping');

  const startXRef = useRef<number | null>(null);
  const startProgressRef = useRef<number>(0);
  const lastXRef = useRef<number>(0);
  const lockedDirRef = useRef<1 | -1 | null>(null);

  const triggerCompleteRip = () => {
    if (phase !== 'ripping') return;
    setIsDragging(false);
    setTearProgress(1);
    setPhase('popping');
    soundEngine.playFoilRipComplete();

    window.setTimeout(() => {
      soundEngine.playSmiskiReveal(Boolean(item.isSecret));
    }, 200);

    window.setTimeout(() => {
      setPhase('exiting');
    }, 960);

    window.setTimeout(() => {
      onRipFinished();
    }, 1340);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'ripping') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    startProgressRef.current = tearProgress;
    if (tearProgress < 0.05) {
      lockedDirRef.current = null;
    }
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null || phase !== 'ripping') return;

    const rawDelta = e.clientX - startXRef.current;
    const stepSpeed = Math.abs(e.clientX - lastXRef.current);
    lastXRef.current = e.clientX;

    if (lockedDirRef.current === null && Math.abs(rawDelta) > 8) {
      const dir: 1 | -1 = rawDelta >= 0 ? 1 : -1;
      lockedDirRef.current = dir;
      setRipDir(dir);
    }

    const activeDir = lockedDirRef.current ?? ripDir;
    const directedDelta = rawDelta * activeDir;
    const nextProgress = Math.max(
      0,
      Math.min(1, startProgressRef.current + directedDelta / FULL_RIP_PX),
    );

    if (stepSpeed > 2) {
      soundEngine.playFoilScrub(stepSpeed);
    }

    setTearProgress(nextProgress);

    if (nextProgress >= 0.86) {
      triggerCompleteRip();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging || phase !== 'ripping') return;
    setIsDragging(false);
    startXRef.current = null;
    if (tearProgress >= 0.86) {
      triggerCompleteRip();
    }
  };

  const isTorn = phase !== 'ripping';

  return (
    <div className={`unbox-stage unbox-stage--bag unbox-stage--bag-${phase}`}>
      <div className="unbox-prompt">
        <h2 className="unbox-prompt__title">
          {phase === 'ripping' ? 'Drag to open' : item.isSecret ? 'SECRET!!' : 'Ta-da!'}
        </h2>
      </div>

      <div
        className={`foil-bag-arena ${isDragging ? 'foil-bag-arena--dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Smiski + Polaroid bursting up out of the opened foil pouch! */}
        <div className={`foil-popout ${isTorn ? 'foil-popout--active' : ''}`}>
          <div className="foil-popout__sparkles" aria-hidden="true">
            <span className="sparkle s1">✦</span>
            <span className="sparkle s2">✧</span>
            <span className="sparkle s3">✦</span>
            <span className="sparkle s4">★</span>
          </div>
          <img
            src={assetUrl(item.sprites.front)}
            alt={item.name}
            className="foil-popout__smiski"
            draggable={false}
          />
          <PolaroidCard
            image={item.polaroid.image}
            caption={item.polaroid.caption}
            tiltDeg={item.polaroid.tiltDeg}
            size="medium"
            className="foil-popout__polaroid"
          />
        </div>

        {/* Unified Two-Piece Ripping Foil Bag Model (slides off once Smiski pops out) */}
        <div
          className={`foil-pouch-wrap ${
            phase === 'exiting' ? 'foil-pouch-wrap--exit' : ''
          }`}
        >
          <FoilBagModel
            tearProgress={tearProgress}
            ripDir={ripDir}
            isDetached={isTorn}
          />

          {/* Horizontal dashed rip arrow hint */}
          {phase === 'ripping' && (
            <div
              className={`rip-line-hint ${
                tearProgress > 0.12 ? 'rip-line-hint--faded' : ''
              }`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 320 40" className="rip-line-svg">
                <line
                  x1="12"
                  y1="20"
                  x2="294"
                  y2="20"
                  stroke="#FFF7E2"
                  strokeWidth="4"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                />
                <path
                  d="M 284 10 L 302 20 L 284 30"
                  fill="none"
                  stroke="#FFF7E2"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {phase === 'ripping' && (
        <p className="unbox-subhint">
          Drag horizontally across the top to rip open the foil bag
        </p>
      )}
    </div>
  );
}
