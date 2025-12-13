import { useCallback, useRef, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import type { ImageFrameState } from '@/lib/types';

interface ImageFrameProps {
  frameIndex: number;
  frameState: ImageFrameState;
  width: number;
  height: number;
}

export default function ImageFrame({ frameIndex, frameState, width, height }: ImageFrameProps) {
  const { getImageById, dropImageOnFrame, removeImageFromFrame, updateFrameOffset, selectFrame, state } = useEditor();
  const frameRef = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });

  const image = frameState.imageId ? getImageById(frameState.imageId) : null;
  const isSelected = state.selectedFrameIndex === frameIndex;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const imageId = e.dataTransfer.getData('imageId');
    if (imageId) {
      dropImageOnFrame(frameIndex, imageId);
    }
  }, [dropImageOnFrame, frameIndex]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!image) return;
    e.preventDefault();
    selectFrame(frameIndex);
    setIsPanning(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: frameState.offsetX,
      offsetY: frameState.offsetY
    };
  }, [image, frameIndex, frameState.offsetX, frameState.offsetY, selectFrame]);

  useEffect(() => {
    if (!isPanning) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      
      const newOffsetX = panStartRef.current.offsetX + dx;
      const newOffsetY = panStartRef.current.offsetY + dy;
      
      updateFrameOffset(frameIndex, newOffsetX, newOffsetY);
    };

    const handleMouseUp = () => {
      setIsPanning(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isPanning, frameIndex, updateFrameOffset]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    selectFrame(frameIndex);
  }, [selectFrame, frameIndex]);

  const imageStyle: React.CSSProperties = image ? {
    transform: `translate(${frameState.offsetX}px, ${frameState.offsetY}px) rotate(${frameState.rotation}deg) scale(${frameState.scale})`,
    filter: `brightness(${100 + frameState.brightness}%) contrast(${100 + frameState.contrast}%)`,
  } : {};

  const handleRemoveImage = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    removeImageFromFrame(frameIndex);
  }, [removeImageFromFrame, frameIndex]);

  return (
    <div
      ref={frameRef}
      className={`relative overflow-hidden border-2 border-dashed transition-colors group ${
        isDragOver 
          ? 'border-primary bg-primary/10' 
          : isSelected 
            ? 'border-primary' 
            : 'border-gray-400'
      } ${image ? 'cursor-move' : 'cursor-default'}`}
      style={{ width, height, backgroundColor: '#c4c4c4' }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      data-testid={`image-frame-${frameIndex}`}
    >
      {image && (
        <>
          <img
            src={image.src}
            alt=""
            className="absolute pointer-events-none select-none"
            style={{
              ...imageStyle,
              width: 'auto',
              height: 'auto',
              minWidth: '100%',
              minHeight: '100%',
              objectFit: 'cover',
              left: '50%',
              top: '50%',
              marginLeft: '-50%',
              marginTop: '-50%',
            }}
            draggable={false}
          />
          <Button
            size="icon"
            variant="destructive"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
            onClick={handleRemoveImage}
            data-testid={`button-remove-frame-image-${frameIndex}`}
          >
            <X className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
