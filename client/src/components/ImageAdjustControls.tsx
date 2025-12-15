import { RotateCw, ZoomIn, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useEditor } from '@/lib/editorContext';
import type { ImageFrameState } from '@/lib/types';

interface ImageAdjustControlsProps {
  frameIndex: number;
  frameState: ImageFrameState;
}

export default function ImageAdjustControls({ frameIndex, frameState }: ImageAdjustControlsProps) {
  const { updateFrameAdjustments, removeImageFromFrame } = useEditor();

  const handleScaleChange = (value: number[]) => {
    updateFrameAdjustments(frameIndex, { scale: value[0] });
  };

  const handleBrightnessChange = (value: number[]) => {
    updateFrameAdjustments(frameIndex, { brightness: value[0] });
  };

  const handleContrastChange = (value: number[]) => {
    updateFrameAdjustments(frameIndex, { contrast: value[0] });
  };

  const handleRotate = () => {
    const newRotation = (frameState.rotation + 90) % 360;
    updateFrameAdjustments(frameIndex, { rotation: newRotation });
  };

  return (
    <div className="bg-card border border-border rounded-md p-4 w-64 shadow-lg" data-testid="panel-image-adjust">
      <h3 className="text-sm font-medium mb-4" data-testid="text-adjust-title">Image Adjustments</h3>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <ZoomIn className="w-3 h-3 text-muted-foreground" />
              <Label className="text-xs">Zoom</Label>
            </div>
            <span className="text-xs text-muted-foreground">{Math.round(frameState.scale * 100)}%</span>
          </div>
          <Slider
            value={[frameState.scale]}
            min={0.5}
            max={3}
            step={0.1}
            onValueChange={handleScaleChange}
            data-testid="slider-zoom"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs">Brightness</Label>
            <span className="text-xs text-muted-foreground">{frameState.brightness}</span>
          </div>
          <Slider
            value={[frameState.brightness]}
            min={-100}
            max={100}
            step={1}
            onValueChange={handleBrightnessChange}
            data-testid="slider-brightness"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs">Contrast</Label>
            <span className="text-xs text-muted-foreground">{frameState.contrast}</span>
          </div>
          <Slider
            value={[frameState.contrast]}
            min={-100}
            max={100}
            step={1}
            onValueChange={handleContrastChange}
            data-testid="slider-contrast"
          />
        </div>

        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRotate}
            className="w-full"
            data-testid="button-rotate"
          >
            <RotateCw className="w-4 h-4 mr-2" />
            Rotate 90°
          </Button>
        </div>

        <div className="pt-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => removeImageFromFrame(frameIndex)}
            className="w-full"
            data-testid="button-delete-frame-image"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Image
          </Button>
        </div>
      </div>
    </div>
  );
}
