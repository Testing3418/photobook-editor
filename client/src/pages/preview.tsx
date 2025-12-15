import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, ChevronLeft, ChevronRight, Smartphone } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import CoverSpread from '@/components/CoverSpread';
import InnerPageSpread from '@/components/InnerPageSpread';
import { useOrientation } from '@/hooks/use-orientation';
import type { Page } from '@/lib/types';

export default function PreviewPage() {
  const [, setLocation] = useLocation();
  const { state, setActivePage, selectFrame, selectPageSide } = useEditor();
  const { isPortrait } = useOrientation();

  const pages: Page[] = state.pages;
  const [spreadIndex, setSpreadIndex] = useState(0);

  // Indexing spreads:
  // 0 => cover spread (cover page at index 0)
  // 1..n => each inner page (page indices 1..)
  const maxSpreadIndex = Math.max(0, pages.length - 1);

  // Keep spreadIndex in sync if page count changes (rare, but safe).
  useEffect(() => {
    setSpreadIndex((v) => Math.min(v, maxSpreadIndex));
  }, [maxSpreadIndex]);

  const activePageIndexFromSpread = useMemo(() => {
    // cover spread maps to page 0; inner spreads map 1:1 to page index
    return Math.min(pages.length - 1, Math.max(0, spreadIndex));
  }, [pages.length, spreadIndex]);

  useEffect(() => {
    // Make editor state follow the preview (so layouts/selection context behave consistently).
    setActivePage(activePageIndexFromSpread, { preserveSelection: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePageIndexFromSpread]);

  const canPrev = spreadIndex > 0;
  const canNext = spreadIndex < maxSpreadIndex;

  const goPrev = () => setSpreadIndex((v) => Math.max(0, v - 1));
  const goNext = () => setSpreadIndex((v) => Math.min(maxSpreadIndex, v + 1));

  // Fit-to-viewport scaling (keeps the spread content identical; only scales it down on small screens).
  // CoverSpread/InnerPageSpread use fixed template sizes, so we measure the expected rendered size.
  const baseSpreadSize = useMemo(() => {
    // Inner spreads render two 340px pages with gap-4 (16px) + scroll container padding (px-6 => 24px each side).
    // Cover spread renders two 340px pages + spine (40px) with no additional padding.
    return activePageIndexFromSpread === 0
      ? { w: 340 + 40 + 340, h: 340 }
      : { w: 2 * 340 + 16 + 2 * 24, h: 340 + 2 * 24 };
  }, [activePageIndexFromSpread]);

  const [fitScale, setFitScale] = useState(1);
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const compute = () => {
      // Reserve space for the top bar and page padding.
      const topBarH = 56; // approximates px-3/py-2 header height
      const stagePad = 24; // preview stage padding/margins
      const availableW = Math.max(1, window.innerWidth - stagePad * 2);
      const availableH = Math.max(1, window.innerHeight - topBarH - stagePad * 2);

      const s = Math.min(1, availableW / baseSpreadSize.w, availableH / baseSpreadSize.h);
      setFitScale(s);
    };

    compute();
    window.addEventListener('resize', compute, { passive: true } as any);
    return () => window.removeEventListener('resize', compute as any);
  }, [baseSpreadSize.w, baseSpreadSize.h]);

  return (
    <div className="h-screen w-screen bg-background flex flex-col" data-testid="preview-page">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              // Clear selection when leaving preview so the editor doesn't feel "stuck"
              selectFrame(null);
              selectPageSide(null);
              setLocation('/');
            }}
            data-testid="preview-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to editor
          </Button>
          <div className="text-sm font-medium">Preview</div>
        </div>

        <div className="text-xs text-muted-foreground">Tap sides or use arrows to turn pages</div>
      </div>

      {/* Rotate hint (mobile portrait) */}
      <div className="sm:hidden">
        {isPortrait && (
          <div className="mx-3 mt-3 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm flex items-center gap-2" data-testid="rotate-hint">
            <Smartphone className="w-4 h-4" />
            Rotate your phone for the best viewing experience.
          </div>
        )}
      </div>

      {/* Flipbook */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full w-full flex items-center justify-center px-3 pb-3 pt-3 mt-2">
          <div className="relative w-full max-w-[1100px]">
            {/* Navigation controls (always visible, safe-area aware) */}
            <div className="sticky top-0 z-50 pointer-events-none" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
              <div className="max-w-[1100px] mx-auto px-3">
                <div className="flex items-center justify-between pt-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="pointer-events-auto shadow-md"
                    onClick={goPrev}
                    disabled={!canPrev}
                    aria-label="Previous page"
                    data-testid="preview-prev"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    className="pointer-events-auto shadow-md"
                    onClick={goNext}
                    disabled={!canNext}
                    aria-label="Next page"
                    data-testid="preview-next"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="relative mx-auto flex items-center justify-center" style={{ perspective: 1400 }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={spreadIndex}
                  className="relative"
                  style={{ transformStyle: 'preserve-3d' }}
                  initial={{ rotateY: 85, opacity: 0.2, scale: 0.98 }}
                  animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                  exit={{ rotateY: -85, opacity: 0.2, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                >
                  {/* Tap zones to turn pages on mobile too */}
                  <div
                    className="absolute inset-y-0 left-0 w-1/3 z-10"
                    onClick={() => canPrev && goPrev()}
                    role="button"
                    aria-label="Previous page"
                  />
                  <div
                    className="absolute inset-y-0 right-0 w-1/3 z-10"
                    onClick={() => canNext && goNext()}
                    role="button"
                    aria-label="Next page"
                  />

                  {/* Spread content reused from editor (scaled to fit viewport when necessary) */}
                  <div
                    style={{
                      transform: `scale(${fitScale})`,
                      transformOrigin: 'top center'
                    }}
                  >
                    {activePageIndexFromSpread === 0 ? <CoverSpread /> : <InnerPageSpread />}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-4 text-center text-xs text-muted-foreground">
              {spreadIndex === 0 ? 'Cover' : `Page ${activePageIndexFromSpread + 1}`} • {spreadIndex + 1}/{maxSpreadIndex + 1}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
