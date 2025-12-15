import UploadPanel from './UploadPanel';
import EditorCanvas from './EditorCanvas';
import PageThumbnails from './PageThumbnails';
import ImageAdjustBar from './ImageAdjustBar';
import { useEditor } from '@/lib/editorContext';

export default function PhotoBookEditor() {
  const { state } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  // Be defensive: during initialization/migration, pages or activePageIndex can be transiently out of sync.
  const safeActivePage = activePage ?? state.pages[0];
  const activeSideKey =
    state.selectedPageSide ??
    (Object.keys(safeActivePage?.sides ?? {})[0] as any);
  const activeSide = activeSideKey ? safeActivePage?.sides?.[activeSideKey] : undefined;
  const selectedFrame = state.selectedFrameIndex !== null ? activeSide?.images?.[state.selectedFrameIndex] : null;
  const hasSelectedImage = !!selectedFrame?.imageId;

  // Fixed, explicit section heights for predictable stacking on mobile.
  // These are layout constants (not padding hacks) so CanvasArea can take the remaining space.
  const PAGE_THUMBNAILS_H = 135; // header + single row thumbnails (mobile)
  const BOTTOM_ACTIONBAR_H = 70; // ImageAdjustBar container height

  return (
    <div className="bg-background" style={{ height: '100dvh' }} data-testid="photo-book-editor">
      <UploadPanel />

      {/* One-column mobile layout (all screen sizes): centered, constrained width */}
      <div className="w-full h-full flex justify-center">
        <div className="w-full h-full max-w-[480px] flex flex-col">
          {/* 1) CanvasArea: takes remaining space and is the only scroll container */}
          <div className="flex-1 min-h-0">
            <EditorCanvas />
          </div>

          {/* 2) PageThumbnails: fixed height, always visible */}
          {/* 2) BottomActionBar: fixed height, always visible (no overlap) */}
          <div
            className="flex-none bg-background"
            style={{ height: `calc(${BOTTOM_ACTIONBAR_H}px + env(safe-area-inset-bottom, 0px))` }}
          >
            <div className="h-full px-4 py-2" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
              {hasSelectedImage && state.selectedFrameIndex !== null ? (
                <ImageAdjustBar frameIndex={state.selectedFrameIndex} frameState={selectedFrame!} />
              ) : (
                <ImageAdjustBar />
              )}
            </div>
          </div>

          {/* 3) PageThumbnails: fixed height, always visible (last / bottom-most) */}
          <div
            className="flex-none bg-background"
            style={{ height: PAGE_THUMBNAILS_H }}
          >
            <PageThumbnails />
          </div>
        </div>
      </div>
    </div>
  );
}
