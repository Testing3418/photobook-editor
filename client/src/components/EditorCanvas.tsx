import { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Upload, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import { useLocation } from 'wouter';
import { toast } from '@/hooks/use-toast';
import CoverSpread from './CoverSpread';
import InnerPageSpread from './InnerPageSpread';

export default function EditorCanvas() {
  const { state, selectFrame, openUploadsDrawer } = useEditor();
  const [, setLocation] = useLocation();
  const [canvasZoom, setCanvasZoom] = useState(1);
  const activePage = state.pages[state.activePageIndex] ?? state.pages[0];
  if (!activePage) return null;
  const activeSideKey = state.selectedPageSide ?? (Object.keys(activePage.sides ?? {})[0] as any);
  const activeSide = activeSideKey ? activePage.sides?.[activeSideKey] : undefined;
  const selectedFrame = state.selectedFrameIndex !== null
    ? activeSide?.images?.[state.selectedFrameIndex]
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


  const validatePrintableSides = () => {
    for (const page of state.pages) {
      for (const [sideKey, side] of Object.entries(page.sides ?? {})) {
        const frames = (side as any).frames ?? [];
        const images = (side as any).images ?? [];

        // Preview validation:
        // - If a side has zero frames, treat it as intentionally blank and allow preview.
        // - If a side has frames, it must have a layout and images array must match frames length.
        if (frames.length > 0) {
          if (!((side as any).layoutId)) {
            return { ok: false as const, pageId: page.id, sideKey };
          }
          if (images.length !== frames.length) {
            return { ok: false as const, pageId: page.id, sideKey };
          }
        }
      }
    }
    return { ok: true as const };
  };

  return (
    <div 
      className="h-full bg-muted/30 flex flex-col relative overflow-auto"
      onClick={handleCanvasClick}
      data-testid="editor-canvas"
    >
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-20 flex items-center gap-1 bg-card border border-border rounded-md p-1 shadow-sm" onClick={(e) => e.stopPropagation()}>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => {
            const result = validatePrintableSides();
            if (!result.ok) {
              toast({
                title: 'Fix layouts before preview',
                description: `Page "${result.pageId}" side "${result.sideKey}" is missing frames.`,
                variant: 'destructive'
              });
              return;
            }
            setLocation('/preview');
          }}
          data-testid="button-preview"
          title="Preview"
        >
          <Eye className="h-4 w-4" />
        </Button>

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

      <div className="flex-1 min-h-0 flex items-center justify-center p-4 mt-8">
        <div 
          onClick={(e) => e.stopPropagation()}
          style={{ 
            transform: `scale(${canvasZoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.2s ease-out',
            overflow: 'auto'
          }}
        >
          {activePage.type === 'cover' ? (
            <CoverSpread />
          ) : (
            <InnerPageSpread />
          )}
        </div>
      </div>

      {/* Floating upload drawer toggle (kept above the bottom thumbnails bar) */}
      <div className="absolute right-4 bottom-6 z-30">
        <Button size="icon" variant="default" onClick={() => openUploadsDrawer()} data-testid="button-open-uploads">
          <Upload className="w-4 h-4" />
        </Button>
      </div>

      {/* Image adjust controls live in the bottom bar */}
    </div>
  );
}
