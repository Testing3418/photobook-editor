import { EditorProvider } from '@/lib/editorContext';
import UploadPanel from './UploadPanel';
import EditorCanvas from './EditorCanvas';
import PageThumbnails from './PageThumbnails';

export default function PhotoBookEditor() {
  return (
    <EditorProvider>
      <div className="h-screen flex flex-col bg-background" data-testid="photo-book-editor">
        <div className="flex-1 flex overflow-hidden">
          <UploadPanel />
          <EditorCanvas />
        </div>
        <div className="relative">
          <PageThumbnails />
        </div>
      </div>
    </EditorProvider>
  );
}
