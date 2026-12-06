# MerryChristmas — Interactive Smiski Christmas Card

A cozy 2D/2.5D illustrated interactive Christmas card built with **Vite + React + TypeScript** and configured for GitHub Pages (`https://titanl.github.io/MerryChristmas/`).

## Customizing Your Photos & Letter

All personal content lives in one place:

1. **Add your photos** to `public/photos/` (`.jpg`, `.png`, or `.webp` work great):
   - 6 Polaroid photos (paired with the 6 Smiskis: Present, Snowman, Candy Cane, Stocking, Star, and Secret Reindeer).
   - Any number of extra memory photos for the dimmed gently drifting collage behind the letter.
2. **Edit [`src/data/cardContent.ts`](src/data/cardContent.ts)**:
   - Update `SMISKI_ITEMS[*].polaroid.image` and optional `caption` for each of the 6 Polaroids.
   - Update `EXTRA_COLLAGE_PHOTOS` with the paths to your extra background memories.
   - Edit `CHRISTMAS_LETTER` (`greeting`, `paragraphs`, and `signature`).

## Local Development

```powershell
npm.cmd install
npm.cmd run dev
```

## Production Build

```powershell
npm.cmd run build
npm.cmd run preview
```

## GitHub Pages Deployment

Pushing to `main` automatically builds and publishes `./dist` via `.github/workflows/deploy.yml`:

1. Commit and push all files (including `package-lock.json` and `public/`).
2. In your GitHub repo, open **Settings → Pages → Source** and choose **GitHub Actions**.
3. Your live card will deploy to `https://titanl.github.io/MerryChristmas/`.
