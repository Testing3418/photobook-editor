import { useCallback, useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { useEditor } from '@/lib/editorContext';
import type { ImageFrameState } from '@/lib/types';

interface ImageFrameProps {
  frameIndex: number;
  frameState: ImageFrameState | null;
  width: number;
  height: number;
  side: 'left' | 'right' | 'front';
}

export default function ImageFrame({
  frameIndex,
  frameState,
  width,
  height,
  side
}: ImageFrameProps) {
  const {
    getImageById,
    updateFrameOffset,
    selectFrame,
    selectPageSide,
    state,
    requestFileUpload,
    requestImageSelection
  } = useEditor();

  const frameRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const [optionsOpen, setOptionsOpen] = useState(false);

  const safeState: ImageFrameState = frameState ?? {
    imageId: null,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    brightness: 0,
    contrast: 0
  };

  const image = safeState.imageId ? getImageById(safeState.imageId) : null;
  const isSelected =
    state.selectedFrameIndex === frameIndex &&
    state.selectedPageSide === side;

  /* ---------- Mouse drag ---------- */
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!image) return;
      e.preventDefault();
      e.stopPropagation();

      selectPageSide(side);   // ✅ CRITICAL
      selectFrame(frameIndex);

      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        offsetX: safeState.offsetX,
        offsetY: safeState.offsetY
      };
    },
    [image, frameIndex, safeState.offsetX, safeState.offsetY, selectFrame, selectPageSide, side]
  );

  useEffect(() => {
    if (!isPanning) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      updateFrameOffset(
        frameIndex,
        panStartRef.current.offsetX + dx,
        panStartRef.current.offsetY + dy
      );
    };

    const handleMouseUp = () => setIsPanning(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isPanning, frameIndex, updateFrameOffset]);

  /* ---------- Click ---------- */
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (optionsOpen) return;

      selectPageSide(side);   // ✅ CRITICAL
      selectFrame(frameIndex);

      if (!image) setOptionsOpen(true);
    },
    [selectPageSide, selectFrame, frameIndex, image, optionsOpen, side]
  );

  const imageStyle: React.CSSProperties = image
    ? {
        transform: `translate(-50%, -50%) translate(${safeState.offsetX}px, ${safeState.offsetY}px) rotate(${safeState.rotation}deg) scale(${safeState.scale})`,
        filter: `brightness(${100 + safeState.brightness}%) contrast(${100 + safeState.contrast}%)`,
        transformOrigin: 'center center'
      }
    : {};

  return (
    <div
      ref={frameRef}
      className={`relative overflow-hidden border-2 border-dashed transition-colors group ${
        isSelected ? 'border-primary' : 'border-gray-400'
      } ${image ? 'cursor-move' : 'cursor-pointer'}`}
      style={{ width, height, backgroundColor: '#c4c4c4' }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      {!image && (
        <button
          type="button"
          className="absolute inset-0 z-10 flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            selectPageSide(side);
            selectFrame(frameIndex);
            setOptionsOpen(true);
          }}
        >
          <div className="h-10 w-10 rounded-full bg-white/70 border shadow-sm flex items-center justify-center">
            <Plus className="h-5 w-5 text-foreground/70" />
          </div>
        </button>
      )}

      <Dialog open={optionsOpen} onOpenChange={setOptionsOpen}>
        <DialogContent
          className="max-w-xs p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <DialogHeader>
            <DialogTitle>Add image</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            <Button
              onClick={() => {
                requestFileUpload(frameIndex);
                setOptionsOpen(false);
              }}
            >
              Upload new
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                requestImageSelection(frameIndex);
                setOptionsOpen(false);
              }}
            >
              From uploads
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {image && (
        <img
          src={image.src}
          alt=""
          className="absolute pointer-events-none select-none"
          style={{
            ...imageStyle,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            left: '50%',
            top: '50%'
          }}
          draggable={false}
        />
      )}
    </div>
  );
}
