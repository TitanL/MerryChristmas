import { assetUrl } from '../data/cardContent';
import { soundEngine } from '../audio/soundEngine';

interface HexBlindBoxModelProps {
  /** Open ratio 0..1 for each of the 3 top flaps (back, left, right) */
  flap1: number;
  flap2: number;
  flap3: number;
  /** True once all 3 flaps are fully open and the single inner bag peeks up */
  bagReady: boolean;
  onClickBag?: () => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function lerpPoints(
  closed: Array<[number, number]>,
  open: Array<[number, number]>,
  t: number,
): string {
  return closed
    .map(([x0, y0], i) => {
      const [x1, y1] = open[i];
      return `${lerp(x0, x1, t).toFixed(1)},${lerp(y0, y1, t).toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Unified 2.5D illustrated Hexagonal Smiski Blind Box model matching style (a) -> (d).
 * - When flaps are closed (0, 0, 0), the 3 hinged flaps form the exact flat green hexagonal lid.
 * - Each upward drag physically hinges one flap open along its real rim edge, exposing the
 *   dark emerald hollow cavity inside and ONE single peeking yellow/silver SMISKI foil bag.
 */
export function HexBlindBoxModel({
  flap1,
  flap2,
  flap3,
  bagReady,
  onClickBag,
}: HexBlindBoxModelProps) {
  // Flap 1: Back wide flap hinged on back edge (104,132)-(216,132)
  const flap1Pts = lerpPoints(
    [
      [104, 132],
      [216, 132],
      [234, 178],
      [86, 178],
    ],
    [
      [104, 132],
      [216, 132],
      [246, 56],
      [96, 46],
    ],
    flap1,
  );
  // Subtle upper crease tab on Flap 1 once mostly open (matches style d)
  const flap1TabPts = lerpPoints(
    [
      [100, 156],
      [220, 156],
      [224, 172],
      [96, 172],
    ],
    [
      [96, 46],
      [246, 56],
      [230, 26],
      [114, 18],
    ],
    flap1,
  );

  // Flap 2: Left angled flap hinged on left rim (58,158)-(104,132) / (58,158)-(88,184)
  const flap2Pts = lerpPoints(
    [
      [58, 158],
      [104, 132],
      [162, 160],
      [88, 184],
    ],
    [
      [58, 158],
      [104, 132],
      [42, 74],
      [8, 114],
    ],
    flap2,
  );

  // Flap 3: Right angled flap hinged on right rim (216,132)-(262,158) / (232,184)-(262,158)
  const flap3Pts = lerpPoints(
    [
      [216, 132],
      [262, 158],
      [232, 184],
      [158, 160],
    ],
    [
      [216, 132],
      [262, 158],
      [312, 118],
      [284, 78],
    ],
    flap3,
  );

  const anyOpen = flap1 > 0.03 || flap2 > 0.03 || flap3 > 0.03;
  // Inner bag stays hidden inside until flaps open, then peeks smoothly up out of the hollow cavity
  const bagPeekOffsetY = bagReady ? 0 : 78;

  return (
    <div className="hex-model-root">
      <svg
        className="hex-model-svg"
        viewBox="0 0 320 404"
        role="img"
        aria-label={
          bagReady
            ? 'Opened Smiski hexagonal blind box with foil blind bag peeking out'
            : 'Smiski Christmas hexagonal blind box'
        }
      >
        <defs>
          {/* Clip path for the hollow top opening so the foil bag rises genuinely from INSIDE the box */}
          <clipPath id="hex-cavity-clip">
            <path d="M 40,0 L 280,0 L 280,162 L 232,184 L 88,184 L 40,162 Z" />
          </clipPath>
          <clipPath id="hex-left-panel-clip">
            <polygon points="58,158 88,184 88,376 58,348" />
          </clipPath>
          <clipPath id="hex-right-panel-clip">
            <polygon points="232,184 262,158 262,348 232,376" />
          </clipPath>
        </defs>

        {/* LAYER 1: Back Flap when open behind cavity (z-order: behind bag when open > 0.45) */}
        {flap1 > 0.45 && (
          <g>
            <polygon
              points={flap1Pts}
              fill="#35945C"
              stroke="#3B2618"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            <polygon
              points={flap1TabPts}
              fill="#2B8450"
              stroke="#3B2618"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* LAYER 2: Hollow Dark Emerald Interior Cavity (exposed as flaps lift!) */}
        {anyOpen && (
          <g>
            {/* Inner back wall */}
            <polygon
              points="104,132 216,132 216,225 104,225"
              fill="#195232"
              stroke="#3B2618"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Inner back-left wall */}
            <polygon
              points="58,158 104,132 104,225 58,225"
              fill="#1E5F3A"
              stroke="#3B2618"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Inner back-right wall */}
            <polygon
              points="216,132 262,158 262,225 216,225"
              fill="#15462A"
              stroke="#3B2618"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* LAYER 3: Single Real Foil Blind Bag Nestled INSIDE the Box Cavity */}
        {anyOpen && (
          <g clipPath="url(#hex-cavity-clip)">
            <g
              className={bagReady ? 'hex-inner-bag hex-inner-bag--bouncing' : 'hex-inner-bag'}
              style={{
                transform: bagReady ? undefined : `translateY(${bagPeekOffsetY}px)`,
                cursor: bagReady ? 'pointer' : 'default',
              }}
              onClick={(e) => {
                if (!bagReady) return;
                e.stopPropagation();
                onClickBag?.();
              }}
              onMouseEnter={() => {
                if (bagReady) soundEngine.playHoverTick();
              }}
            >
              <image
                href={assetUrl('assets/props/foil-bag-sealed.png')}
                x="94"
                y="104"
                width="132"
                height="154"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          </g>
        )}

        {/* LAYER 4: Front 3 Hexagonal Box Panels (always in front of the cavity & lower bag!) */}
        {/* Left angled facet */}
        <polygon
          points="58,158 88,184 88,376 58,348"
          fill="#227947"
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <g clipPath="url(#hex-left-panel-clip)">
          {/* Hanging lime Christmas bauble on left facet */}
          <line x1="74" y1="168" x2="74" y2="232" stroke="#185231" strokeWidth="2.5" />
          <ellipse cx="74" cy="264" rx="14" ry="28" fill="#89C145" stroke="#3B2618" strokeWidth="3.5" />
          <path d="M 70 238 Q 76 264 70 290" fill="none" stroke="#B6E16B" strokeWidth="4" opacity="0.7" />
          <ellipse cx="56" cy="316" rx="10" ry="22" fill="#DE8F7E" stroke="#3B2618" strokeWidth="3" />
        </g>

        {/* Right angled facet */}
        <polygon
          points="232,184 262,158 262,348 232,376"
          fill="#1E6D3F"
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <g clipPath="url(#hex-right-panel-clip)">
          {/* Hanging red striped Christmas bauble on right facet */}
          <line x1="246" y1="168" x2="246" y2="246" stroke="#15472A" strokeWidth="2.5" />
          <ellipse cx="246" cy="282" rx="16" ry="30" fill="#D44335" stroke="#3B2618" strokeWidth="3.5" />
          <path d="M 242 254 Q 248 282 242 310" fill="none" stroke="#EE6E59" strokeWidth="4" opacity="0.65" />
        </g>

        {/* Center front panel */}
        <polygon
          points="88,184 232,184 232,376 88,376"
          fill="#2B8F55"
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        {/* Crisp Japanese + English SMISKI header typography */}
        <text
          x="160"
          y="220"
          textAnchor="middle"
          fill="#E4EE65"
          fontFamily="'Fredoka', sans-serif"
          fontWeight="700"
          fontSize="24"
          letterSpacing="1"
        >
          スミスキー
        </text>
        <text
          x="160"
          y="238"
          textAnchor="middle"
          fill="#E4EE65"
          fontFamily="'Fredoka', sans-serif"
          fontWeight="700"
          fontSize="12"
          letterSpacing="4"
        >
          SMISKI
        </text>
        {/* Star Smiski artwork printed on front panel (matching official box) */}
        <line x1="156" y1="244" x2="156" y2="266" stroke="#C5E67A" strokeWidth="2.2" opacity="0.85" />
        <image
          href={assetUrl('assets/smiskis/star-front.png')}
          x="104"
          y="254"
          width="112"
          height="108"
          preserveAspectRatio="xMidYMid meet"
        />
        {/* Subtle bauble peeking on right edge of front panel */}
        <path
          d="M 231 255 C 216 262, 215 304, 231 312 Z"
          fill="#D44335"
          stroke="#3B2618"
          strokeWidth="3"
        />

        {/* LAYER 5: Side Flaps (Left & Right) + Closed Back Flap */}
        {/* Flap 1 while still below 0.45 (covering top lid) */}
        {flap1 <= 0.45 && (
          <polygon
            points={flap1Pts}
            fill="#34945C"
            stroke="#3B2618"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
        )}

        {/* Flap 2 (Left) */}
        <polygon
          points={flap2Pts}
          fill={flap2 > 0.3 ? '#3BA065' : '#35965E'}
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />

        {/* Flap 3 (Right) */}
        <polygon
          points={flap3Pts}
          fill={flap3 > 0.3 ? '#318E58' : '#35965E'}
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />

        {/* When completely closed (all 3 flaps at 0), draw crisp flat closed hexagonal lid cleanly */}
        {!anyOpen && (
          <g>
            <polygon
              points="104,132 216,132 262,158 232,184 88,184 58,158"
              fill="#35965E"
              stroke="#3B2618"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
            {/* Subtle interlocking flap seam crease hints on top lid */}
            <path
              d="M 104,132 L 160,158 L 216,132 M 160,158 L 160,184"
              fill="none"
              stroke="#247345"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        )}

        {/* Crisp outer rim stroke across front top edges so flaps hinge seamlessly */}
        <polyline
          points="58,158 88,184 232,184 262,158"
          fill="none"
          stroke="#3B2618"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Accessible floating click pill right above the single peeking foil bag */}
      {bagReady && (
        <button
          type="button"
          className="hex-bag-click-pill"
          onClick={onClickBag}
          onMouseEnter={() => soundEngine.playHoverTick()}
        >
          Click bag!
        </button>
      )}
    </div>
  );
}
