import ImageFrame from './ImageFrame';
import { useEditor } from '@/lib/editorContext';
import { useEffect, useRef, useState } from 'react';

const SWIPE_HINT_KEY = 'photobook-inner-swipe-hint-dismissed';

export default function InnerPageSpread() {
  const { state, selectPageSide, setActivePage } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  if (!activePage) return null;

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [showSwipeHint, setShowSwipeHint] = useState(false);

  const leftSide = activePage.sides?.left;
  const rightSide = activePage.sides?.right;
  const isRightOnlyType = activePage.type === 'right_only';

  const containerWidth = 340;
  const containerHeight = 340;
  const spineWidth = 24;
  const pageGap = 16;

  useEffect(() => {
    try {
      setShowSwipeHint(localStorage.getItem(SWIPE_HINT_KEY) !== '1');
    } catch {
      setShowSwipeHint(true);
    }
  }, []);

  const renderSideFrames = (sideKey: 'left' | 'right') => {
    const side = sideKey === 'left' ? leftSide : rightSide;
    if (!side) return null;

    return side.frames.map((f, idx) => (
      <div
        key={f.id}
        style={{
          position: 'absolute',
          left: Math.round(f.x * containerWidth),
          top: Math.round(f.y * containerHeight)
        }}
      >
        <ImageFrame
          frameIndex={idx}
          frameState={side.images?.[idx]}
          width={Math.round(f.w * containerWidth)}
          height={Math.round(f.h * containerHeight)}
          side={sideKey}
        />
      </div>
    ));
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div
        ref={scrollerRef}
        className="relative w-full overflow-x-auto px-6 py-6"
      >
        {showSwipeHint && (
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-2 z-30">
            <div className="rounded-full bg-background/90 border px-3 py-1 text-xs">
              Swipe left / right
            </div>
          </div>
        )}

        <div className="flex items-start w-max">
          <div className="flex-none" style={{ width: 12 }} />

          {/* LEFT PAGE */}
          <div
            className={`relative bg-gray-100 border border-r-0 ${
              state.selectedPageSide === 'left'
                ? 'border-primary'
                : 'border-gray-200'
            }`}
            style={{ width: containerWidth, height: containerHeight }}
            onClick={() => {
              if (!leftSide || isRightOnlyType) return;
              setActivePage(state.activePageIndex, { preserveSelection: true });
              selectPageSide('left');
            }}
          >
            <div className="absolute inset-4 border border-dashed border-gray-300" />
            <div className="absolute inset-0 overflow-hidden">
              {!isRightOnlyType && renderSideFrames('left')}
            </div>
          </div>

          {/* SPINE */}
          <div
            className="relative flex-none"
            style={{ width: spineWidth, height: containerHeight }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300" />
          </div>

          {/* RIGHT PAGE */}
          <div
            className={`relative bg-gray-100 border border-l-0 ${
              state.selectedPageSide === 'right'
                ? 'border-primary'
                : 'border-gray-200'
            }`}
            style={{ width: containerWidth, height: containerHeight }}
            onClick={() => {
              if (!rightSide) return;
              setActivePage(state.activePageIndex, { preserveSelection: true });
              selectPageSide('right');
            }}
          >
            <div className="absolute inset-4 border border-dashed border-gray-300" />
            <div className="absolute inset-0 overflow-hidden">
              {renderSideFrames('right')}
            </div>
          </div>

          <div className="flex-none" style={{ width: 12 }} />
        </div>
      </div>
    </div>
  );
}
