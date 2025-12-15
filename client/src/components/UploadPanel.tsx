import { useCallback, useRef, useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import type { UploadedImage } from '@/lib/types';

export default function UploadPanel() {
  const editor = useEditor();
  const {
    state,
    addUploadedImage,
    removeUploadedImage,
    assignImageToFrame,
    clearFilePickerRequest,
    closeUploadsDrawer,
    clearImageSelection
  } = editor;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<number | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const isUploading = uploadingCount > 0;

  // Editing persistence contract:
  // - Images and layouts are stored locally (localStorage).
  // - Cloudinary is reserved for uploading the FINAL generated PDF only.
  // So the upload tray is purely local and should work offline.

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    const requestedFrame = pendingRef.current;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;

      (async () => {
        setUploadingCount((c) => c + 1);
        try {
          const img = new Image();
          img.onload = () => {
            // Local-only image id used by layouts (stored in localStorage).
            const id = `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
            const uploadedImage: UploadedImage = {
              id,
              src: img.src,
              name: file.name,
              width: img.width,
              height: img.height
            };
            addUploadedImage(uploadedImage);
            if (requestedFrame !== null && requestedFrame !== undefined) {
              assignImageToFrame(requestedFrame, uploadedImage.id);
              clearFilePickerRequest();
              pendingRef.current = null;
              closeUploadsDrawer();
            }
          };
          img.onerror = () => {
            setUploadingCount((c) => Math.max(0, c - 1));
          };

          // Load file into a local data URL (persistable in localStorage).
          const reader = new FileReader();
          reader.onerror = () => setUploadingCount((c) => Math.max(0, c - 1));
          reader.onload = () => {
            img.src = String(reader.result ?? '');
          };
          reader.readAsDataURL(file);
        } catch (e) {
          // Errors are swallowed to avoid breaking the UI; uploads are best-effort.
          setUploadingCount((c) => Math.max(0, c - 1));
        } finally {
          // Decrement once the network upload finishes; image decode may still be pending.
          setUploadingCount((c) => Math.max(0, c - 1));
        }
      })();
    });
  }, [addUploadedImage, assignImageToFrame, clearFilePickerRequest, closeUploadsDrawer]);

  // Drag-and-drop intentionally disabled in favor of explicit selection/Upload flow

  // Watch for requests to open the file picker from elsewhere in the UI
  // If a request appears, trigger the native file input and remember the requested frame index
  // so that after upload we can assign the image into that frame.
  useEffect(() => {
    const req = state.filePickerRequestFrame;
    if (req !== null && req !== undefined) {
      pendingRef.current = req;
      // open the system file picker
      fileInputRef.current?.click();
    }
  }, [state.filePickerRequestFrame]);

  // Drawer: only render when open
  if (!state.isUploadsOpen) return null;

  return (
    // Drawer anchored to the right; full height overlay
  <div data-testid="upload-panel" className="fixed right-0 top-0 h-full w-full max-w-[480px] bg-background border-l border-border z-40 shadow-lg flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="text-sm font-medium text-foreground" data-testid="text-upload-title">Uploads</h2>
        <div>
          <Button size="icon" variant="ghost" onClick={() => { closeUploadsDrawer(); clearImageSelection(); }}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div className="p-4">
        <Button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full"
          data-testid="button-upload-images"
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <div className="mr-2 h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              Uploading…
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload images
            </>
          )}
        </Button>
        {isUploading && (
          <div className="mt-2 text-xs text-muted-foreground" data-testid="text-uploading">
            Uploading {uploadingCount} file{uploadingCount === 1 ? '' : 's'}…
          </div>
        )}

      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
        data-testid="input-file-upload"
      />

      <div className="flex-1 overflow-y-auto p-4">
        {state.selectionRequestFrame !== null && (
          <div className="mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
            Select an image to place into the frame. Tap a thumbnail to assign.
          </div>
        )}

  <div className="grid grid-cols-2 gap-2">
          {state.uploadedImages.map((img: UploadedImage) => (
            <div
              key={img.id}
              className="relative aspect-square bg-muted rounded-md cursor-pointer group overflow-hidden"
              // drag disabled: selection/upload flow
              onClick={(e) => {
                e.stopPropagation();
                if (state.selectionRequestFrame !== null && state.selectionRequestFrame !== undefined) {
                  // assign to the requested frame
                  assignImageToFrame(state.selectionRequestFrame, img.id);
                  clearImageSelection();
                  // Close uploads drawer after selection
                  closeUploadsDrawer();
                }
              }}
              data-testid={`thumbnail-uploaded-${img.id}`}
            >
              <img
                src={img.src}
                alt={img.name}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Overlay controls (kept separate from the image so positioning never drifts) */}
              <div className="absolute inset-0 z-20 pointer-events-none">
                <Button
                  size="icon"
                  variant="ghost"
                  className="pointer-events-auto absolute left-[2px] top-[2px] h-7 w-7 p-0 rounded-full shadow-sm bg-black/55 text-white hover:bg-black/70"
                  title="Delete"
                  aria-label={`Delete ${img.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    removeUploadedImage(img.id);
                  }}
                  data-testid={`button-delete-upload-${img.id}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
