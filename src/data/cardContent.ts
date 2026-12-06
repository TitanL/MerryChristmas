export type SmiskiId =
  | 'present'
  | 'snowman'
  | 'candy-cane'
  | 'stocking'
  | 'star'
  | 'reindeer';

export interface ShelfPlacement {
  /** Horizontal center position as a percentage of the 16:9 room stage */
  leftPct: number;
  /** Bottom contact baseline (top surface of the LUSTIGT birch ledge) as % of stage height */
  bottomSurfacePct: number;
  /** Slight organic tilt for the Polaroid leaning next to the figure */
  polaroidTiltDeg: number;
  /** Fine-tuned visual height scale for the Smiski figure on the shelf */
  figureScale?: number;
}

export interface SmiskiCardItem {
  id: SmiskiId;
  name: string;
  subtitle: string;
  isSecret?: boolean;
  sprites: {
    front: string;
    side: string;
    back: string;
  };
  shelfSpot: ShelfPlacement;
  polaroid: {
    /**
     * Path relative to `public/` — replace with your real photo!
     * Example: 'photos/my-photo-1.jpg'
     */
    image: string;
    /** Optional handwritten caption shown on the bottom white Polaroid border */
    caption?: string;
    tiltDeg: number;
  };
}

export interface LetterContent {
  greeting: string;
  paragraphs: string[];
  signature: string;
}

/** Resolves a path inside `public/` cleanly for both local dev and GitHub Pages `/MerryChristmas/`. */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${relativePath.replace(/^\/+/, '')}`;
}

/**
 * ============================================================================
 * CUSTOMIZE YOUR CHRISTMAS CARD HERE!
 * ============================================================================
 * 1. Drop your 6 Polaroid photos into `public/photos/` and update `polaroid.image`
 *    (and optional `polaroid.caption`) for each of the 6 Smiskis below.
 * 2. Drop any extra background memories into `public/photos/` and list them in
 *    `EXTRA_COLLAGE_PHOTOS` below.
 * 3. Edit `CHRISTMAS_LETTER` with your personal holiday message and signature.
 */

export const SMISKI_ITEMS: SmiskiCardItem[] = [
  {
    id: 'present',
    name: 'Smiski Present',
    subtitle: 'Wrapped up just for you',
    sprites: {
      front: 'assets/smiskis/present-front.png',
      side: 'assets/smiskis/present-side.png',
      back: 'assets/smiskis/present-back.png',
    },
    shelfSpot: {
      // Shelf 1 (top ledge), left of center birch beam
      leftPct: 47.6,
      bottomSurfacePct: 14.3,
      polaroidTiltDeg: 6,
      figureScale: 0.92,
    },
    polaroid: {
      image: 'photos/polaroid-1.svg',
      caption: 'Our favorite winter moment',
      tiltDeg: 5,
    },
  },
  {
    id: 'snowman',
    name: 'Smiski Snowman',
    subtitle: 'Cozy in the snow',
    sprites: {
      front: 'assets/smiskis/snowman-front.png',
      side: 'assets/smiskis/snowman-side.png',
      back: 'assets/smiskis/snowman-back.png',
    },
    shelfSpot: {
      // Shelf 2, right of center birch beam
      leftPct: 58.0,
      bottomSurfacePct: 21.1,
      polaroidTiltDeg: 5,
      figureScale: 0.96,
    },
    polaroid: {
      image: 'photos/polaroid-2.svg',
      caption: 'Warm cocoa & cold noses',
      tiltDeg: -4,
    },
  },
  {
    id: 'candy-cane',
    name: 'Smiski Candy Cane',
    subtitle: 'Holding on tight',
    sprites: {
      front: 'assets/smiskis/candy-cane-front.png',
      side: 'assets/smiskis/candy-cane-side.png',
      back: 'assets/smiskis/candy-cane-back.png',
    },
    shelfSpot: {
      // Shelf 3 (middle), left of center beam (right of green ladder)
      leftPct: 47.4,
      bottomSurfacePct: 28.0,
      polaroidTiltDeg: 7,
      figureScale: 0.96,
    },
    polaroid: {
      image: 'photos/polaroid-3.svg',
      caption: 'Sweetest memories together',
      tiltDeg: 6,
    },
  },
  {
    id: 'stocking',
    name: 'Smiski Stocking',
    subtitle: 'Tucked in nice & warm',
    sprites: {
      front: 'assets/smiskis/stocking-front.png',
      side: 'assets/smiskis/stocking-side.png',
      back: 'assets/smiskis/stocking-back.png',
    },
    shelfSpot: {
      // Shelf 4, right of black ladder
      leftPct: 61.5,
      bottomSurfacePct: 34.3,
      polaroidTiltDeg: 6,
      figureScale: 0.95,
    },
    polaroid: {
      image: 'photos/polaroid-4.svg',
      caption: 'Cozy nights by the lights',
      tiltDeg: -5,
    },
  },
  {
    id: 'star',
    name: 'Smiski Star',
    subtitle: 'Shining bright on the tree',
    sprites: {
      front: 'assets/smiskis/star-front.png',
      side: 'assets/smiskis/star-side.png',
      back: 'assets/smiskis/star-back.png',
    },
    shelfSpot: {
      // Shelf 5 (bottom), left side (clear of green ladder)
      leftPct: 43.0,
      bottomSurfacePct: 41.9,
      polaroidTiltDeg: 5,
      figureScale: 0.92,
    },
    polaroid: {
      image: 'photos/polaroid-5.svg',
      caption: 'You make every day glow',
      tiltDeg: 4,
    },
  },
  {
    id: 'reindeer',
    name: 'Smiski Reindeer',
    subtitle: 'Rare Secret Pull!',
    isSecret: true,
    sprites: {
      front: 'assets/smiskis/reindeer-front.png',
      side: 'assets/smiskis/reindeer-side.png',
      back: 'assets/smiskis/reindeer-back.png',
    },
    shelfSpot: {
      // Shelf 5 (bottom), right of center birch beam
      leftPct: 57.3,
      bottomSurfacePct: 41.9,
      polaroidTiltDeg: 7,
      figureScale: 0.85,
    },
    polaroid: {
      image: 'photos/polaroid-6.svg',
      caption: 'My favorite secret surprise',
      tiltDeg: -3,
    },
  },
];

/**
 * Extra photos displayed in the gently drifting, dimmed collage behind the
 * unfolded Christmas letter. Add as many `photos/...` entries as you like!
 */
export const EXTRA_COLLAGE_PHOTOS: string[] = [
  'photos/extra-1.svg',
  'photos/extra-2.svg',
  'photos/extra-3.svg',
  'photos/extra-4.svg',
  'photos/extra-5.svg',
  'photos/extra-6.svg',
  'photos/extra-7.svg',
  'photos/extra-8.svg',
];

/**
 * Your personal Christmas letter content inside the red envelope.
 */
export const CHRISTMAS_LETTER: LetterContent = {
  greeting: 'Merry Christmas',
  paragraphs: [
    'I wanted to make you a little cozy corner full of glowing Smiskis and some of my favorite moments with you this year.',
    'Thank you for every laugh, every quiet night in, and every little adventure we have shared. Having you by my side makes even the coldest winter days feel warm and bright.',
    'Here is to many more memories, blind-box pulls, and cozy holidays together. I hope this little surprise brought a smile to your face!',
  ],
  signature: 'Angelina <3',
};
