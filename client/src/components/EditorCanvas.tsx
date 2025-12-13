import { useEditor } from '@/lib/editorContext';
import CoverSpread from './CoverSpread';
import InnerPageSpread from './InnerPageSpread';
import ImageAdjustControls from './ImageAdjustControls';

export default function EditorCanvas() {
  const { state, selectFrame } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  const selectedFrame = state.selectedFrameIndex !== null 
    ? activePage.frames[state.selectedFrameIndex] 
    : null;

  const handleCanvasClick = () => {
    selectFrame(null);
  };

  return (
    <div 
      className="flex-1 bg-muted/30 p-8 flex items-center justify-center relative"
      onClick={handleCanvasClick}
      data-testid="editor-canvas"
    >
      <div onClick={(e) => e.stopPropagation()}>
        {activePage.type === 'cover' ? (
          <CoverSpread />
        ) : (
          <InnerPageSpread />
        )}
      </div>

      {selectedFrame && selectedFrame.imageId && state.selectedFrameIndex !== null && (
        <div className="absolute top-4 right-4" onClick={(e) => e.stopPropagation()}>
          <ImageAdjustControls 
            frameIndex={state.selectedFrameIndex} 
            frameState={selectedFrame} 
          />
        </div>
      )}
    </div>
  );
}
