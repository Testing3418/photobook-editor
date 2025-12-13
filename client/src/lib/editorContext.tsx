import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { 
  type EditorState, 
  type UploadedImage, 
  type ImageFrameState,
  type Page,
  createDefaultCoverPage, 
  createDefaultInnerPage 
} from './types';

interface EditorContextType {
  state: EditorState;
  addUploadedImage: (image: UploadedImage) => void;
  removeUploadedImage: (imageId: string) => void;
  setActivePage: (index: number) => void;
  selectFrame: (index: number | null) => void;
  dropImageOnFrame: (frameIndex: number, imageId: string) => void;
  removeImageFromFrame: (frameIndex: number) => void;
  updateFrameOffset: (frameIndex: number, offsetX: number, offsetY: number) => void;
  updateFrameAdjustments: (frameIndex: number, updates: Partial<ImageFrameState>) => void;
  updateText: (textId: string, content: string) => void;
  getImageById: (id: string) => UploadedImage | undefined;
}

const EditorContext = createContext<EditorContextType | null>(null);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EditorState>(() => {
    const pages: Page[] = [
      createDefaultCoverPage(),
      ...Array.from({ length: 8 }, (_, i) => createDefaultInnerPage(i + 1))
    ];
    return {
      pages,
      activePageIndex: 0,
      uploadedImages: [],
      selectedFrameIndex: null
    };
  });

  const addUploadedImage = useCallback((image: UploadedImage) => {
    setState(prev => ({
      ...prev,
      uploadedImages: [...prev.uploadedImages, image]
    }));
  }, []);

  const removeUploadedImage = useCallback((imageId: string) => {
    setState(prev => {
      const pages = prev.pages.map(page => ({
        ...page,
        frames: page.frames.map(frame => 
          frame.imageId === imageId 
            ? { ...frame, imageId: null, offsetX: 0, offsetY: 0, scale: 1, rotation: 0, brightness: 0, contrast: 0 }
            : frame
        )
      }));
      return {
        ...prev,
        uploadedImages: prev.uploadedImages.filter(img => img.id !== imageId),
        pages
      };
    });
  }, []);

  const setActivePage = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      activePageIndex: index,
      selectedFrameIndex: null
    }));
  }, []);

  const selectFrame = useCallback((index: number | null) => {
    setState(prev => ({
      ...prev,
      selectedFrameIndex: index
    }));
  }, []);

  const dropImageOnFrame = useCallback((frameIndex: number, imageId: string) => {
    setState(prev => {
      const pages = [...prev.pages];
      const activePage = { ...pages[prev.activePageIndex] };
      const frames = [...activePage.frames];
      frames[frameIndex] = {
        ...frames[frameIndex],
        imageId,
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        rotation: 0,
        brightness: 0,
        contrast: 0
      };
      activePage.frames = frames;
      pages[prev.activePageIndex] = activePage;
      return { ...prev, pages, selectedFrameIndex: frameIndex };
    });
  }, []);

  const removeImageFromFrame = useCallback((frameIndex: number) => {
    setState(prev => {
      const pages = [...prev.pages];
      const activePage = { ...pages[prev.activePageIndex] };
      const frames = [...activePage.frames];
      frames[frameIndex] = {
        ...frames[frameIndex],
        imageId: null,
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        rotation: 0,
        brightness: 0,
        contrast: 0
      };
      activePage.frames = frames;
      pages[prev.activePageIndex] = activePage;
      return { ...prev, pages, selectedFrameIndex: null };
    });
  }, []);

  const updateFrameOffset = useCallback((frameIndex: number, offsetX: number, offsetY: number) => {
    setState(prev => {
      const pages = [...prev.pages];
      const activePage = { ...pages[prev.activePageIndex] };
      const frames = [...activePage.frames];
      frames[frameIndex] = { ...frames[frameIndex], offsetX, offsetY };
      activePage.frames = frames;
      pages[prev.activePageIndex] = activePage;
      return { ...prev, pages };
    });
  }, []);

  const updateFrameAdjustments = useCallback((frameIndex: number, updates: Partial<ImageFrameState>) => {
    setState(prev => {
      const pages = [...prev.pages];
      const activePage = { ...pages[prev.activePageIndex] };
      const frames = [...activePage.frames];
      frames[frameIndex] = { ...frames[frameIndex], ...updates };
      activePage.frames = frames;
      pages[prev.activePageIndex] = activePage;
      return { ...prev, pages };
    });
  }, []);

  const updateText = useCallback((textId: string, content: string) => {
    setState(prev => {
      const pages = [...prev.pages];
      const activePage = { ...pages[prev.activePageIndex] };
      const texts = activePage.texts.map(t => 
        t.id === textId ? { ...t, content } : t
      );
      activePage.texts = texts;
      pages[prev.activePageIndex] = activePage;
      return { ...prev, pages };
    });
  }, []);

  const getImageById = useCallback((id: string) => {
    return state.uploadedImages.find(img => img.id === id);
  }, [state.uploadedImages]);

  return (
    <EditorContext.Provider value={{
      state,
      addUploadedImage,
      removeUploadedImage,
      setActivePage,
      selectFrame,
      dropImageOnFrame,
      removeImageFromFrame,
      updateFrameOffset,
      updateFrameAdjustments,
      updateText,
      getImageById
    }}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within EditorProvider');
  }
  return context;
}
