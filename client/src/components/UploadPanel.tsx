import { useCallback, useRef } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import type { UploadedImage } from '@/lib/types';

export default function UploadPanel() {
  const { state, addUploadedImage } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const uploadedImage: UploadedImage = {
            id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            src: e.target?.result as string,
            name: file.name,
            width: img.width,
            height: img.height
          };
          addUploadedImage(uploadedImage);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }, [addUploadedImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent, imageId: string) => {
    e.dataTransfer.setData('imageId', imageId);
    e.dataTransfer.effectAllowed = 'copy';
  }, []);

  return (
    <div className="w-56 border-r border-border bg-background p-4 flex flex-col h-full">
      <h2 className="text-sm font-medium text-foreground mb-3" data-testid="text-upload-title">Upload</h2>
      
      <div
        className="border-2 border-dashed border-muted-foreground/30 rounded-md p-6 flex flex-col items-center justify-center text-center mb-4 min-h-[160px]"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        data-testid="dropzone-upload"
      >
        <Upload className="w-8 h-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">
          Drag and drop images or upload from your computer.
        </p>
      </div>

      <Button 
        onClick={() => fileInputRef.current?.click()}
        className="w-full mb-4"
        data-testid="button-upload-images"
      >
        Upload images
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
        data-testid="input-file-upload"
      />

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-2">
          {state.uploadedImages.map((img) => (
            <div
              key={img.id}
              className="aspect-square bg-muted rounded-md overflow-hidden cursor-grab"
              draggable
              onDragStart={(e) => handleDragStart(e, img.id)}
              data-testid={`thumbnail-uploaded-${img.id}`}
            >
              <img
                src={img.src}
                alt={img.name}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
