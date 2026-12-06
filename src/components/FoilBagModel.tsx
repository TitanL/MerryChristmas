interface FoilBagModelProps {
  /** Scrubbable rip progress 0..1 */
  tearProgress: number;
  /** Direction user started ripping: 1 = left->right, -1 = right->left */
  ripDir: 1 | -1;
  /** True once strip completely tears free */
  isDetached: boolean;
}

/**
 * Shared jagged tear seam running horizontally across y ≈ 74..90 inside viewBox 0..240 x 0..290.
 * Component A (Lower Pouch) and Component B (Top Strip) share this EXACT seam so at tearProgress=0
 * the bag looks 100% intact with zero visible cut, and rips cleanly apart along this jagged line!
 */
const JAGGED_SEAM_D =
  'M 10 78 L 26 84 L 44 75 L 62 85 L 82 77 L 102 88 L 122 79 L 144 90 L 166 80 L 188 89 L 208 81 L 230 88';

const BAG_OUTLINE_D =
  'M 18 22 Q 74 30 120 26 Q 172 30 222 18 C 228 62 225 148 228 214 C 230 248 226 268 216 276 Q 168 282 120 278 Q 66 284 24 274 C 14 266 13 242 15 206 C 17 142 13 68 18 22 Z';

const STRIP_CLIP_D = `${JAGGED_SEAM_D} L 245 88 L 245 0 L 0 0 L 0 78 Z`;
const POUCH_CLIP_D = `${JAGGED_SEAM_D} L 245 88 L 245 296 L 0 296 L 0 78 Z`;

function FoilBagArtwork() {
  return (
    <g>
      {/* Reflective silver metallic foil base */}
      <path d={BAG_OUTLINE_D} fill="#D9D8CF" />

      {/* Diagonal yellow foil stripes + repeating SMISKI print */}
      <g clipPath="url(#foil-outer-clip)">
        {/* Subtle crinkle light/shadow facets */}
        <polygon points="10,20 125,115 10,165" fill="#C2C0B5" opacity="0.55" />
        <polygon points="232,40 130,145 232,205" fill="#ECECE6" opacity="0.65" />
        <polygon points="14,195 110,170 72,282 14,282" fill="#B5B3A7" opacity="0.5" />
        <polygon points="145,205 228,170 228,282 128,282" fill="#ECECE6" opacity="0.55" />

        {/* Diagonal bright yellow SMISKI bands */}
        <g transform="rotate(-24 120 150)">
          {[-45, 22, 89, 156, 223, 290].map((y, idx) => (
            <g key={idx}>
              <rect x="-80" y={y} width="420" height="32" fill="#F2D12E" />
              {/* Repeating yellow "SMISKI" text printed on the silver stripes */}
              <text
                x="-38"
                y={y - 10}
                fill="#E8C626"
                fontFamily="'Fredoka', sans-serif"
                fontWeight="700"
                fontSize="24"
                letterSpacing="5"
                opacity="0.9"
              >
                SMISKI SMISKI SMISKI
              </text>
            </g>
          ))}
        </g>

        {/* Hand-illustrated crinkle fold ink accents matching Model Sheet style (c) */}
        <path
          d="M 40 185 Q 72 162 106 178"
          fill="none"
          stroke="#3B2618"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path
          d="M 152 212 Q 186 202 204 224"
          fill="none"
          stroke="#3B2618"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 48 118 Q 84 110 112 122"
          fill="none"
          stroke="#FFFDF2"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>

      {/* Crisp cozy thick warm dark-brown outline */}
      <path
        d={BAG_OUTLINE_D}
        fill="none"
        stroke="#3B2618"
        strokeWidth="6.5"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function FoilBagModel({
  tearProgress,
  ripDir,
  isDetached,
}: FoilBagModelProps) {
  const p = Math.max(0, Math.min(1, tearProgress));
  // Smooth opening peel of the Top Strip component pivoted from the untorn hinge side
  const pivotX = ripDir === 1 ? 226 : 16;
  const pivotY = 82;
  const peelAngle = isDetached ? ripDir * 24 : ripDir * p * 22;
  const peelLiftY = isDetached ? -26 : -p * 20;
  const peelShiftX = isDetached ? ripDir * 14 : ripDir * p * 12;

  // Reveal the dark interior slit strictly over the ripped width
  const slitWidth = p * 206;
  const slitX = ripDir === 1 ? 18 : 224 - slitWidth;

  return (
    <svg
      className="foil-model-svg"
      viewBox="-24 -48 288 344"
      role="img"
      aria-label="Smiski yellow and silver foil blind bag"
    >
      <defs>
        <clipPath id="foil-outer-clip">
          <path d={BAG_OUTLINE_D} />
        </clipPath>
        <clipPath id="foil-strip-clip">
          <path d={STRIP_CLIP_D} />
        </clipPath>
        <clipPath id="foil-pouch-clip">
          <path d={POUCH_CLIP_D} />
        </clipPath>
        <clipPath id="foil-torn-span-clip">
          <rect x={slitX} y="56" width={slitWidth} height="56" />
        </clipPath>
        <radialGradient id="foil-glow-grad" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor="#E6FF99" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#B8E46B" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#B8E46B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dark hollow foil interior + glowing pale-green peek visible ONLY as the bag rips open */}
      {p > 0.02 && (
        <g clipPath="url(#foil-torn-span-clip)">
          <ellipse
            cx="120"
            cy="84"
            rx={Math.max(12, 98 * p)}
            ry={Math.max(4, 18 * p)}
            fill="#2B241A"
            stroke="#3B2618"
            strokeWidth="3.5"
          />
          <ellipse
            cx="120"
            cy="82"
            rx={Math.max(8, 76 * p)}
            ry={Math.max(3, 14 * p)}
            fill="url(#foil-glow-grad)"
          />
        </g>
      )}

      {/* COMPONENT A: Lower Pouch (stationary half below shared jagged seam) */}
      <g clipPath="url(#foil-pouch-clip)">
        <FoilBagArtwork />
      </g>
      {/* Jagged torn edge outline on Lower Pouch — appears ONLY along the ripped span! */}
      {p > 0.02 && (
        <g clipPath="url(#foil-torn-span-clip)">
          <path
            d={JAGGED_SEAM_D}
            fill="none"
            stroke="#3B2618"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* COMPONENT B: Top Strip (seamless at p=0; peels upward along jagged seam as p grows; detaches & flies off!) */}
      <g
        className={isDetached ? 'foil-strip-piece foil-strip-piece--fly' : 'foil-strip-piece'}
        style={{
          transformOrigin: `${pivotX}px ${pivotY}px`,
          transform: isDetached
            ? undefined
            : `translate(${peelShiftX.toFixed(1)}px, ${peelLiftY.toFixed(1)}px) rotate(${peelAngle.toFixed(1)}deg)`,
        }}
      >
        <g clipPath="url(#foil-strip-clip)">
          <FoilBagArtwork />
        </g>
        {/* Matching jagged torn bottom edge on the Top Strip — invisible at p=0, crisp as it rips! */}
        {p > 0.02 && (
          <g clipPath={isDetached ? undefined : 'url(#foil-torn-span-clip)'}>
            <path
              d={JAGGED_SEAM_D}
              fill="none"
              stroke="#3B2618"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
