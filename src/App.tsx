import { useMemo, useState } from 'react';
import { SMISKI_ITEMS, type SmiskiCardItem } from './data/cardContent';
import { soundEngine } from './audio/soundEngine';
import { CozyRoomStage, type SceneCameraMode } from './components/CozyRoomStage';
import { DisplayBox } from './components/DisplayBox';
import { BlindBoxOpenStage } from './components/BlindBoxOpenStage';
import { FoilBagRipStage } from './components/FoilBagRipStage';
import { FigureRevealStage } from './components/FigureRevealStage';
import { EnvelopeStage } from './components/EnvelopeStage';
import { LetterStage } from './components/LetterStage';
import { PhotoLightbox } from './components/PhotoLightbox';

type AppScene =
  | 'start'
  | 'box-select'
  | 'box-open'
  | 'bag-rip'
  | 'reveal'
  | 'room-hub'
  | 'revisit'
  | 'envelope'
  | 'letter';

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a fresh unboxing queue per page load:
 * - Pulls 1..5: the 5 regular Smiskis in randomized order.
 * - Pull 6 (final box): ALWAYS the Secret Reindeer for a joyful finale!
 */
function buildUnboxingQueue(): SmiskiCardItem[] {
  const regulars = SMISKI_ITEMS.filter((item) => !item.isSecret);
  const secret = SMISKI_ITEMS.find((item) => item.isSecret);
  const shuffled = shuffleArray(regulars);
  return secret ? [...shuffled, secret] : shuffled;
}

export function App() {
  const unboxingQueue = useMemo(() => buildUnboxingQueue(), []);

  const [scene, setScene] = useState<AppScene>('start');
  const [remainingSlots, setRemainingSlots] = useState<boolean[]>([
    true,
    true,
    true,
    true,
    true,
    true,
  ]);
  const [placedItems, setPlacedItems] = useState<SmiskiCardItem[]>([]);
  const [newlyPlacedId, setNewlyPlacedId] = useState<string | null>(null);
  const [selectingSlot, setSelectingSlot] = useState<number | null>(null);
  const [activeItem, setActiveItem] = useState<SmiskiCardItem | null>(null);
  const [envelopeRevealed, setEnvelopeRevealed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lightbox, setLightbox] = useState<{
    image: string;
    caption?: string;
  } | null>(null);

  const openedCount = placedItems.length;
  const remainingCount = remainingSlots.filter(Boolean).length;

  const handleSelectBlindBox = (slotIndex: number) => {
    if (selectingSlot !== null || !remainingSlots[slotIndex]) return;

    // Unlock Web Audio + cozy fireplace/holiday ambiance on very first click
    soundEngine.unlockAndStartAmbiance();
    soundEngine.playBoxSelect();

    const nextPullIndex = 6 - remainingCount;
    const pulledItem = unboxingQueue[nextPullIndex] ?? SMISKI_ITEMS[0];

    setSelectingSlot(slotIndex);
    setActiveItem(pulledItem);

    // Briefly lift the clicked box & slide the display box tray away
    window.setTimeout(() => {
      setRemainingSlots((prev) =>
        prev.map((present, idx) => (idx === slotIndex ? false : present)),
      );
      setSelectingSlot(null);
      setScene('box-open');
    }, 460);
  };

  const handleBagClicked = () => {
    setScene('bag-rip');
  };

  const handleRipFinished = () => {
    setScene('reveal');
  };

  const handleRevealDone = () => {
    if (scene === 'revisit') {
      setScene('room-hub');
      return;
    }

    if (!activeItem) {
      setScene('room-hub');
      return;
    }

    const itemJustOpened = activeItem;
    const nextPlaced = placedItems.some((p) => p.id === itemJustOpened.id)
      ? placedItems
      : [...placedItems, itemJustOpened];

    setPlacedItems(nextPlaced);
    setNewlyPlacedId(itemJustOpened.id);
    setScene('room-hub');

    window.setTimeout(() => {
      soundEngine.playShelfPlace();
    }, 260);

    window.setTimeout(() => {
      setNewlyPlacedId(null);
    }, 1150);

    // If all 6 boxes are now placed on the shelf, slide the empty display box left to reveal the red envelope!
    if (nextPlaced.length >= SMISKI_ITEMS.length && !envelopeRevealed) {
      window.setTimeout(() => {
        soundEngine.playDeskSlide();
        setEnvelopeRevealed(true);
      }, 900);
    }
  };

  const handleClickDeskDisplayBox = () => {
    if (remainingCount <= 0) return;
    soundEngine.unlockAndStartAmbiance();
    soundEngine.playBoxSelect();
    setScene('box-select');
  };

  const handleClickShelfItem = (item: SmiskiCardItem) => {
    setActiveItem(item);
    setScene('revisit');
  };

  const handleToggleMute = () => {
    soundEngine.unlockAndStartAmbiance();
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const cameraMode: SceneCameraMode =
    scene === 'room-hub'
      ? 'hub'
      : scene === 'start' || scene === 'box-select'
        ? 'focus-desk'
        : 'focus-overlay';

  const showDeskDisplayBox = scene === 'room-hub' || scene === 'revisit' || scene === 'envelope' || scene === 'letter';

  return (
    <div className="app-viewport">
      <div className="stage-frame">
        {/* Unified Cozy 16:9 Room Always Anchored Behind Every Scene */}
        <CozyRoomStage
          cameraMode={cameraMode}
          placedItems={placedItems}
          newlyPlacedId={newlyPlacedId}
          remainingSlots={remainingSlots}
          showDeskDisplayBox={showDeskDisplayBox}
          envelopeRevealed={envelopeRevealed}
          onClickDeskDisplayBox={handleClickDeskDisplayBox}
          onClickShelfItem={handleClickShelfItem}
          onClickEnvelope={() => setScene('envelope')}
        />

        {/* Top-Right Discreet Audio Toggle + Room Progress Pill */}
        <div className="top-hud">
          {scene === 'room-hub' && (
            <div className="hud-pill hud-pill--progress">
              {envelopeRevealed
                ? 'All 6 collected — click the red envelope!'
                : `${openedCount} / 6 Smiskis on shelf`}
            </div>
          )}
          <button
            type="button"
            className="hud-pill hud-pill--audio"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute cozy audio' : 'Mute cozy audio'}
            title={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? '🔇 Muted' : '🔊 Cozy Audio'}
          </button>
        </div>

        {/* Scene Overlay: Initial "Click to begin" & Display Box Picker */}
        {(scene === 'start' || scene === 'box-select') && (
          <div
            className={`overlay-center overlay-select ${
              selectingSlot !== null ? 'overlay-select--leaving' : ''
            }`}
          >
            <div className="unbox-prompt">
              <h1 className="unbox-prompt__title unbox-prompt__title--hero">
                {scene === 'start' ? 'Gift delivered!!' : 'Pick your next box'}
              </h1>
              <p className="unbox-subhint">
                {scene === 'start'
                  ? 'Choose any Smiski Christmas blind box to open'
                  : `${remainingCount} blind ${remainingCount === 1 ? 'box' : 'boxes'} left in the tray`}
              </p>
            </div>

            <div className="select-box-entrance">
              <DisplayBox
                remainingSlots={remainingSlots}
                mode="select"
                selectedSlot={selectingSlot}
                onSelectSlot={handleSelectBlindBox}
              />
            </div>

            {scene === 'box-select' && (
              <button
                type="button"
                className="cozy-btn cozy-btn--ghost select-back-btn"
                onClick={() => {
                  soundEngine.playHoverTick();
                  setScene('room-hub');
                }}
              >
                ← Back to Shelf
              </button>
            )}
          </div>
        )}

        {/* Scene Overlay: 3-Flap Hexagonal Blind Box Opening */}
        {scene === 'box-open' && (
          <div className="overlay-center">
            <BlindBoxOpenStage onBagClicked={handleBagClicked} />
          </div>
        )}

        {/* Scene Overlay: Scrubbable Horizontal Foil Blind Bag Rip */}
        {scene === 'bag-rip' && activeItem && (
          <div className="overlay-center">
            <FoilBagRipStage item={activeItem} onRipFinished={handleRipFinished} />
          </div>
        )}

        {/* Scene Overlay: Smiski + Polaroid Reveal (or Shelf Revisit) */}
        {(scene === 'reveal' || scene === 'revisit') && activeItem && (
          <div className="overlay-center">
            <FigureRevealStage
              item={activeItem}
              isRevisit={scene === 'revisit'}
              onDone={handleRevealDone}
              onOpenLightbox={(image, caption) => setLightbox({ image, caption })}
            />
          </div>
        )}

        {/* Scene Overlay: Draggable Red Envelope */}
        {scene === 'envelope' && (
          <div className="overlay-center">
            <EnvelopeStage
              onOpened={() => setScene('letter')}
              onBackToShelf={() => setScene('room-hub')}
            />
          </div>
        )}

        {/* Scene Overlay: Unfolded Christmas Letter + 6 Side Polaroids + Dimmed Drifting Collage */}
        {scene === 'letter' && (
          <div className="overlay-center overlay-center--full">
            <LetterStage
              items={placedItems.length === 6 ? placedItems : SMISKI_ITEMS}
              onBackToShelf={() => setScene('room-hub')}
              onOpenLightbox={(image, caption) => setLightbox({ image, caption })}
            />
          </div>
        )}

        {/* Enlarged Polaroid Photo Lightbox */}
        {lightbox && (
          <PhotoLightbox
            image={lightbox.image}
            caption={lightbox.caption}
            onClose={() => setLightbox(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
