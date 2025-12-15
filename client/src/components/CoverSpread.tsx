import ImageFrame from './ImageFrame';
import SpineText from './SpineText';
import { useEditor } from '@/lib/editorContext';
import { coverColorOptions } from '@/lib/layouts';
import TextEditDialog from './TextEditDialog';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function CoverSpread() {
  const {
    state,
    updateText,
    updateTextLetterSpacing,
    selectPageSide,
    setActivePage
  } = useEditor() as any;

  const activePage = state.pages[state.activePageIndex] ?? state.pages[0];
  if (!activePage) return null;

  const frontSide = activePage.sides?.front;

  const titleText = activePage.texts.find((t: any) => t.id === 'title');
  const subtitleText = activePage.texts.find((t: any) => t.id === 'subtitle');
  const spineText = activePage.texts.find((t: any) => t.id === 'spine');

  const colorId = activePage.colorId || 'pink';
  const colorOption = coverColorOptions.find(c => c.id === colorId);
  const bgColorClass = colorOption?.bgColor || 'bg-pink-100';
  const borderColorClass =
    bgColorClass === 'bg-pink-100' ? 'border-pink-200' : 'border-gray-300';
  const textColorClass = colorOption?.textColor || 'text-gray-800';

  const templateSize = 340;
  const spineWidth = 40;

  const scrollerRef = useRef<HTMLDivElement | null>(null);

  // Start focused on [SPINE + FRONT]
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollLeft = templateSize;
    });
  }, [templateSize, state.activePageIndex]);

  const [textModalOpen, setTextModalOpen] = useState(false);
  const [activeTextId, setActiveTextId] =
    useState<'title' | 'subtitle' | 'spine' | null>(null);

  const activeText = useMemo(() => {
    if (!activeTextId) return null;
    return activePage.texts.find((t: any) => t.id === activeTextId) ?? null;
  }, [activeTextId, activePage.texts]);

  const openTextEditor = (id: 'title' | 'subtitle' | 'spine') => {
    setActiveTextId(id);
    setTextModalOpen(true);
  };

  return (
    <div className="w-full overflow-x-hidden" data-testid="cover-spread">
      {activeText && (
        <TextEditDialog
          open={textModalOpen}
          onOpenChange={setTextModalOpen}
          title={activeTextId === 'spine' ? 'Edit spine text' : 'Edit text'}
          showLetterSpacing
          initial={{
            text: activeText.content ?? '',
            letterSpacing: activeText.letterSpacing
          }}
          onApply={({ text, letterSpacing }) => {
            if (!activeTextId) return;
            updateText(activeTextId, text);
            if (typeof letterSpacing === 'number') {
              updateTextLetterSpacing(activeTextId, letterSpacing);
            }
          }}
        />
      )}

      {/* HORIZONTAL SCROLLER */}
      <div
        ref={scrollerRef}
        className="relative w-full overflow-x-auto px-6 py-6 scroll-px-6"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="flex w-max shadow-lg">
          {/* BACK */}
          <div
            className={`relative ${bgColorClass} border ${borderColorClass}`}
            style={{ width: templateSize, height: templateSize }}
            onClick={() => {
              setActivePage(state.activePageIndex, { preserveSelection: true });
              selectPageSide(null);
            }}
          >
            <div className="absolute inset-4 border border-dashed opacity-50" />
          </div>

          {/* SPINE */}
          <div
            className={`relative bg-gradient-to-r flex items-center justify-center ${bgColorClass}`}
            style={{ width: spineWidth, height: templateSize }}
          >
            {spineText && (
              <button
                type="button"
                className="flex justify-center h-full w-full bg-transparent"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePage(state.activePageIndex, { preserveSelection: true });
                  selectPageSide(null);
                  openTextEditor('spine');
                }}
              >
                <SpineText
                  value={spineText.content}
                  letterSpacing={spineText.letterSpacing}
                />
              </button>
            )}
          </div>

          {/* FRONT */}
          <div
            className={`relative ${bgColorClass} border ${borderColorClass} ${
              state.selectedPageSide === 'front'
                ? 'border-primary'
                : ''
            }`}
            style={{ width: templateSize, height: templateSize }}
            onClick={() => {
              setActivePage(state.activePageIndex, { preserveSelection: true });
              selectPageSide('front');   // ✅ CRITICAL
            }}
          >
            <div className="absolute inset-4 border border-dashed opacity-50" />

            <div className="absolute top-6 left-6 right-6 bottom-24 flex items-center justify-center">
              <ImageFrame
                frameIndex={0}
                frameState={frontSide?.images?.[0]}
                width={templateSize - 48}
                height={170}
                side="front"   // ✅ CRITICAL
              />
            </div>

            <div className="flex flex-col absolute bottom-12 left-0 right-0 text-center">
              {titleText && (
                <button
                  className={`font-serif text-2xl tracking-widest ${textColorClass}`}
                  style={{ letterSpacing: `${titleText.letterSpacing}px` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openTextEditor('title');
                  }}
                >
                  {titleText.content || 'Click to edit'}
                </button>
              )}

              {subtitleText && (
                <button
                  className="text-xs tracking-wider text-gray-600 mt-1"
                  style={{ letterSpacing: `${subtitleText.letterSpacing}px` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openTextEditor('subtitle');
                  }}
                >
                  {subtitleText.content || 'Click to edit'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
