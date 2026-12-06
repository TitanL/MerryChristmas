import { useRef, useState } from 'react';
import { assetUrl, type SmiskiCardItem } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';
import { PolaroidCard } from './PolaroidCard';

interface FoilBagRipStageProps {
  item: SmiskiCardItem;
  onRipFinished: () => void;
}

const FULL_RIP_PX = 210;

export function FoilBagRipStage({ item, onRipFinished }: FoilBagRipStageProps) {
  const [tearProgress, setTearProgress] = useState(0); // 0..1 scrubbable!
  const [isDragging, setIsDragging] = useState(false);
  const [ripDir, setRipDir] = useState<1 | -1>(1); // 1 = left->right, -1 = right->left
  const [phase, setPhase] = useState<'ripping' | 'popping' | 'exiting'>('ripping');

  const startXRef = useRef<number | null>(null);
  const startProgressRef = useRef<number>(0);
  const lastXRef = useRef<number>(0);
  const lockedDirRef = useRef<1 | -1 | null>(null);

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

    // Lock direction based on initial drag direction when starting from closed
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

    if (nextProgress >= 0.88) {
      triggerCompleteRip();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging || phase !== 'ripping') return;
    setIsDragging(false);
    startXRef.current = null;
    if (tearProgress >= 0.88) {
      triggerCompleteRip();
    }
  };

  const triggerCompleteRip = () => {
    if (phase !== 'ripping') return;
    setIsDragging(false);
    setTearProgress(1);
    setPhase('popping');
    soundEngine.playFoilRipComplete();

    window.setTimeout(() => {
      soundEngine.playSmiskiReveal(Boolean(item.isSecret));
    }, 210);

    window.setTimeout(() => {
      setPhase('exiting');
    }, 980);

    window.setTimeout(() => {
      onRipFinished();
    }, 1360);
  };

  const isTorn = phase !== 'ripping';
  // Tear strip peel transforms driven smoothly by scrubbable tearProgress (0..1)
  const stripTranslateX = ripDir * tearProgress * 46;
  const stripTranslateY = -tearProgress * 36;
  const stripRotate = ripDir * tearProgress * 18;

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
        {/* Pop-out Smiski + Tilted Polaroid bursting up out of the torn bag! */}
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

        {/* Foil Pouch Body (slides down off-screen once Smiski pops out!) */}
        <div className={`foil-pouch-wrap ${phase === 'exiting' ? 'foil-pouch-wrap--exit' : ''}`}>
          {/* Inner phosphorescent glow peeking from inside as the tear opens */}
          <div
            className="foil-inner-glow"
            style={{ opacity: Math.min(1, tearProgress * 1.15) }}
            aria-hidden="true"
          />

          {/* Torn lower pouch (Style c) */}
          <img
            src={assetUrl('assets/props/foil-bag-torn-bottom.png')}
            alt="Smiski yellow and silver foil blind bag"
            className="foil-bag-img foil-bag-img--bottom"
            draggable={false}
          />

          {/* Sealed top overlay that smoothly wipes away horizontally as you scrub! */}
          {!isTorn && (
            <div
              className="foil-sealed-mask"
              style={{
                clipPath:
                  ripDir === 1
                    ? `inset(0 0 0 ${tearProgress * 100}%)`
                    : `inset(0 ${tearProgress * 100}% 0 0)`,
              }}
            >
              <img
                src={assetUrl('assets/props/foil-bag-sealed.png')}
                alt=""
                className="foil-bag-img foil-bag-img--sealed"
                draggable={false}
              />
            </div>
          )}

          {/* Style (c) Jagged Top Tear Strip — scrubs smoothly open/closed, then flies away! */}
          <img
            src={assetUrl('assets/props/foil-bag-torn-strip.png')}
            alt=""
            className={`foil-bag-strip ${isTorn ? 'foil-bag-strip--detached' : ''}`}
            style={
              !isTorn
                ? {
                    opacity: tearProgress > 0.03 ? 1 : 0,
                    transform: `translate(${stripTranslateX}px, ${stripTranslateY}px) rotate(${stripRotate}deg)`,
                    transformOrigin: ripDir === 1 ? 'right bottom' : 'left bottom',
                  }
                : undefined
            }
            draggable={false}
          />

          {/* Horizontal dashed rip arrow hint (matching wireframe) */}
          {phase === 'ripping' && (
            <div
              className={`rip-line-hint ${tearProgress > 0.12 ? 'rip-line-hint--faded' : ''}`}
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
