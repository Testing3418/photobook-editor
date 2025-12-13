import { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import CoverSpread from './CoverSpread';
import InnerPageSpread from './InnerPageSpread';
import ImageAdjustControls from './ImageAdjustControls';

export default function EditorCanvas() {
  const { state, selectFrame } = useEditor();
  const [canvasZoom, setCanvasZoom] = useState(1);
  const activePage = state.pages[state.activePageIndex];
  const selectedFrame = state.selectedFrameIndex !== null 
    ? activePage.frames[state.selectedFrameIndex] 
    : null;

  const handleCanvasClick = () => {
    selectFrame(null);
  };

  const handleZoomIn = () => {
    setCanvasZoom(prev => Math.min(prev + 0.25, 2));
  };

  const handleZoomOut = () => {
    setCanvasZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setCanvasZoom(1);
  };

  return (
    <div 
      className="flex-1 bg-muted/30 flex flex-col relative overflow-hidden"
      onClick={handleCanvasClick}
      data-testid="editor-canvas"
    >
      <div className="absolute top-4 left-4 z-20 flex items-center gap-1 bg-card border border-border rounded-md p-1 shadow-sm" onClick={(e) => e.stopPropagation()}>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleZoomOut}
          disabled={canvasZoom <= 0.5}
          data-testid="button-canvas-zoom-out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="text-xs text-muted-foreground min-w-[3rem] text-center" data-testid="text-canvas-zoom">
          {Math.round(canvasZoom * 100)}%
        </span>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleZoomIn}
          disabled={canvasZoom >= 2}
          data-testid="button-canvas-zoom-in"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleResetZoom}
          disabled={canvasZoom === 1}
          data-testid="button-canvas-zoom-reset"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto flex items-center justify-center p-8">
        <div 
          onClick={(e) => e.stopPropagation()}
          style={{ 
            transform: `scale(${canvasZoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.2s ease-out'
          }}
        >
          {activePage.type === 'cover' ? (
            <CoverSpread />
          ) : (
            <InnerPageSpread />
          )}
        </div>
      </div>

      {selectedFrame && selectedFrame.imageId && state.selectedFrameIndex !== null && (
        <div className="absolute top-4 right-4 z-20" onClick={(e) => e.stopPropagation()}>
          <ImageAdjustControls 
            frameIndex={state.selectedFrameIndex} 
            frameState={selectedFrame} 
          />
        </div>
      )}
    </div>
  );
}
