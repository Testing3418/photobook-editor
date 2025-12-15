import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { 
  type EditorState, 
  type UploadedImage, 
  type ImageFrameState,
  type Page,
  type FrameRect,
  type PageSideState,
  createDefaultCoverPage, 
  createDefaultInnerPage 
} from './types';
import { innerLayouts, coverLayouts, type Layout } from './layouts';

const STORAGE_KEY = 'photobook-editor-state';

interface EditorContextType {
  state: EditorState;
  // Request the browser file picker. If frameIndex is provided, the freshly uploaded image will be assigned to that frame.
  addUploadedImage: (image: UploadedImage) => void;
  // Hybrid persistence: uploaded images are sourced from Cloudinary per order.
  // The upload tray uses this to replace the entire list from the server.
  setUploadedImages: (images: UploadedImage[]) => void;
  removeUploadedImage: (imageId: string) => void;
  setActivePage: (index: number, opts?: { preserveSelection?: boolean }) => void;
  selectFrame: (index: number | null) => void;
  selectPageSide: (side: 'left' | 'right' | null) => void;
  requestFileUpload: (frameIndex?: number | null) => void;
  clearFilePickerRequest: () => void;
  // Open/close uploads drawer and request selection from existing uploads
  openUploadsDrawer: () => void;
  closeUploadsDrawer: () => void;
  requestImageSelection: (frameIndex: number) => void;
  clearImageSelection: () => void;
  assignImageToFrame: (frameIndex: number, imageId: string) => void;
  removeImageFromFrame: (frameIndex: number) => void;
  updateFrameOffset: (frameIndex: number, offsetX: number, offsetY: number) => void;
  updateFrameAdjustments: (frameIndex: number, updates: Partial<ImageFrameState>) => void;
  applyLayout: (layoutId: string, pageIndex?: number, side?: 'left' | 'right' | 'both' | null) => void;
  // Preview helper to show which side will be affected while hovering layout options
  setLayoutPreviewSide: (side: 'left' | 'right' | null) => void;
  applyCoverColor: (colorId: string, pageIndex?: number) => void;
  updateText: (textId: string, content: string) => void;
  getImageById: (id: string) => UploadedImage | undefined;
  addNewPage: (index?: number) => void;
  removePage: (index?: number) => void;
  // Final output persistence (Cloudinary): store only the final PDF reference locally.
  setFinalPdf: (pdf: EditorState['finalPdf']) => void;
}

const EditorContext = createContext<EditorContextType | null>(null);

function isLegacyPage(page: any): boolean {
  return !!page && Array.isArray(page.frames) && typeof page.layoutId === 'string';
}

function ensureImageState(): ImageFrameState {
  return {
    imageId: null,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    brightness: 0,
    contrast: 0
  };
}

function createDefaultInnerSide() {
  const layout = innerLayouts[0]; // default inner layout
  const cloned = cloneLayoutToSide(layout);
  return {
    layoutId: layout.id,
    frames: cloned.frames,
    images: cloned.images
  };
}

function cloneLayoutToSide(layout: Layout): { frames: FrameRect[]; images: ImageFrameState[] } {
  const frames: FrameRect[] = layout.frames.map((f, i) => ({
    id: `f${i + 1}`,
    x: f.x / 100,
    y: f.y / 100,
    w: f.width / 100,
    h: f.height / 100
  }));
  return { frames, images: frames.map(() => ensureImageState()) };
}

function migrateLegacyState(raw: any): EditorState | null {
  try {
    if (!raw || !Array.isArray(raw.pages)) return null;
    // Already migrated if first page has sides
    if (raw.pages[0] && raw.pages[0].sides) return raw as EditorState;

    const allLayouts: Layout[] = [...innerLayouts, ...coverLayouts];
    const findLayout = (id: string, fallbackId: string) =>
      allLayouts.find(l => l.id === id) ?? allLayouts.find(l => l.id === fallbackId) ?? allLayouts[0];

    const pages: Page[] = raw.pages.map((p: any, idx: number) => {
      if (!isLegacyPage(p)) {
        // If unknown shape, fall back to a safe default page.
        return idx === 0 ? createDefaultCoverPage() : createDefaultInnerPage(idx);
      }

      if (p.type === 'cover') {
        const next = createDefaultCoverPage();
        next.id = p.id ?? next.id;
        next.colorId = p.colorId ?? next.colorId;
        next.texts = Array.isArray(p.texts) ? p.texts : next.texts;

        // Legacy cover used frames[0] as the front image slot.
        const legacyFrontImage = p.frames?.[0] ?? null;
        next.sides.front = {
          ...next.sides.front,
          images: [legacyFrontImage ? { ...ensureImageState(), ...legacyFrontImage } : ensureImageState()]
        };
        return next;
      }

      // Legacy inner page used a single frames[0..11] array, where 0..5 were left and 6..11 were right.
      const defaultLayoutId = typeof p.layoutId === 'string' ? p.layoutId : 'single-full';
      const leftLayoutId = typeof p.leftLayoutId === 'string' ? p.leftLayoutId : defaultLayoutId;
      const rightLayoutId = typeof p.rightLayoutId === 'string' ? p.rightLayoutId : defaultLayoutId;

      const leftLayout = findLayout(leftLayoutId, defaultLayoutId);
      const rightLayout = findLayout(rightLayoutId, defaultLayoutId);

      const leftCloned = cloneLayoutToSide(leftLayout);
      const rightCloned = cloneLayoutToSide(rightLayout);

      const leftImages = leftCloned.images.map((img, i) => ({ ...img, ...(p.frames?.[i] ?? {}) }));
      const rightImages = rightCloned.images.map((img, i) => ({ ...img, ...(p.frames?.[6 + i] ?? {}) }));

  // Page 2 (array index 1) is always right-only.
  const isRightOnly = idx === 1;

      const next: Page = {
        id: p.id ?? `page-${idx}`,
        type: isRightOnly ? 'right_only' : 'spread',
        sides: isRightOnly
          ? {
              right: { layoutId: rightLayout.id, frames: rightCloned.frames, images: rightImages }
            }
          : {
              left: { layoutId: leftLayout.id, frames: leftCloned.frames, images: leftImages },
              right: { layoutId: rightLayout.id, frames: rightCloned.frames, images: rightImages }
            },
        texts: Array.isArray(p.texts) ? p.texts : []
      };
      return next;
    });

    return {
      pages,
      activePageIndex: typeof raw.activePageIndex === 'number' ? raw.activePageIndex : 0,
      uploadedImages: Array.isArray(raw.uploadedImages) ? raw.uploadedImages : [],
      selectedFrameIndex: null,
      selectedPageSide: null,
      filePickerRequestFrame: null,
      isUploadsOpen: false,
      selectionRequestFrame: null,
      layoutPreviewSide: null
    };
  } catch (e) {
    console.error('Failed to migrate legacy editor state:', e);
    return null;
  }
}

function resolvePageTypeByIndex(pageIndex: number, page: Page): Page['type'] {
  if (pageIndex === 0) return 'cover';
  if (pageIndex === 1) return 'right_only';
  // Default all other inner pages to spread.
  return page.type === 'inside_blank' ? 'inside_blank' : 'spread';
}

function normalizePages(pages: Page[]): Page[] {
  return pages.map((p, idx) => {
    const type = resolvePageTypeByIndex(idx, p);
    if (type === p.type && p.sides) return p;

    // Normalize sides to match enforced type.
    if (type === 'right_only') {
      return {
        ...p,
        type,
        sides: p.sides?.right
          ? { right: p.sides.right }
          : createDefaultInnerPage(1).sides
      };
    }
    if (type === 'spread') {
      const left = p.sides?.left ?? createDefaultInnerPage(2).sides.left;
      const right = p.sides?.right ?? createDefaultInnerPage(2).sides.right;
      return { ...p, type, sides: { left, right } };
    }
    if (type === 'inside_blank') {
      return { ...p, type, sides: {} };
    }
    // cover
    return { ...p, type, sides: p.sides ?? createDefaultCoverPage().sides };
  });
}

export function canAddNewPage(pages: Page[]): boolean {
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    if (!p || p.type === 'inside_blank') continue;

    if (p.type === 'cover') {
      const front = (p.sides?.front as PageSideState) ?? null;
      if (front) {
        const frames = front.frames ?? [];
        const images = front.images ?? [];
        for (let j = 0; j < frames.length; j++) {
          const img = images[j];
          if (!img || !img.imageId) return false;
        }
      }
    } else if (p.type === 'right_only') {
      const right = (p.sides?.right as PageSideState) ?? null;
      if (!right) return false;
      const frames = right.frames ?? [];
      const images = right.images ?? [];
      for (let j = 0; j < frames.length; j++) {
        const img = images[j];
        if (!img || !img.imageId) return false;
      }
    } else if (p.type === 'spread') {
      const left = (p.sides?.left as PageSideState) ?? null;
      const right = (p.sides?.right as PageSideState) ?? null;
      if (!left || !right) return false;
      const lframes = left.frames ?? [];
      const limages = left.images ?? [];
      for (let j = 0; j < lframes.length; j++) {
        const img = limages[j];
        if (!img || !img.imageId) return false;
      }
      const rframes = right.frames ?? [];
      const rimages = right.images ?? [];
      for (let j = 0; j < rframes.length; j++) {
        const img = rimages[j];
        if (!img || !img.imageId) return false;
      }
    }
  }
  return true;
}

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EditorState>(() => {
    // Try to load saved state from localStorage
    if (typeof window !== 'undefined') {
      try {
        const savedState = localStorage.getItem(STORAGE_KEY);
        if (savedState) {
          const parsed = JSON.parse(savedState);
          const migrated = migrateLegacyState(parsed);
          const nextState = (migrated ?? parsed) as EditorState;
          if (nextState?.pages) {
            return {
              ...nextState,
              pages: normalizePages(nextState.pages),
              // Editing is local-only: keep uploadedImages in localStorage.
              uploadedImages: Array.isArray(nextState.uploadedImages) ? nextState.uploadedImages : [],
              finalPdf: nextState.finalPdf ?? null,
            };
          }
          return nextState;
        }
      } catch (error) {
        console.error('Failed to load saved state from localStorage:', error);
      }
    }

    // Create default state if no saved state exists
    const pages: Page[] = normalizePages([
      createDefaultCoverPage(),
      createDefaultInnerPage(1)
    ]);
    return {
      pages,
      activePageIndex: 0,
      uploadedImages: [],
      finalPdf: null,
      selectedFrameIndex: null,
      selectedPageSide: null,
      filePickerRequestFrame: null,
      isUploadsOpen: false,
        selectionRequestFrame: null,
        layoutPreviewSide: null
    };
  });

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        // Persistence:
        // - Images and layouts are stored locally during editing.
        // - Cloudinary is used only to store the FINAL generated PDF.
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save state to localStorage:', error);
      }
    }
  }, [state]);

  const addUploadedImage = useCallback((image: UploadedImage) => {
    setState(prev => ({
      ...prev,
      uploadedImages: [...prev.uploadedImages, image]
    }));
  }, []);

  const setUploadedImages = useCallback((images: UploadedImage[]) => {
    setState(prev => ({
      ...prev,
      uploadedImages: images
    }));
  }, []);

  const removeUploadedImage = useCallback((imageId: string) => {
    setState(prev => {
      const pages = prev.pages.map(page => {
        const sides: Record<string, any> = {};
        for (const [sideKey, side] of Object.entries(page.sides ?? {})) {
          const nextImages = (side.images ?? []).map(img =>
            img.imageId === imageId
              ? { ...img, imageId: null, offsetX: 0, offsetY: 0, scale: 1, rotation: 0, brightness: 0, contrast: 0 }
              : img
          );
          sides[sideKey] = { ...side, images: nextImages };
        }
        return { ...page, sides };
      });
      return {
        ...prev,
        uploadedImages: prev.uploadedImages.filter(img => img.id !== imageId),
        pages
      };
    });
  }, []);

  const setActivePage = useCallback((index: number, opts?: { preserveSelection?: boolean }) => {
    setState(prev => ({
      ...prev,
      activePageIndex: index,
      ...(opts?.preserveSelection
        ? {}
        : {
            selectedFrameIndex: null,
            selectedPageSide: null
          })
    }));
  }, []);

  const selectFrame = useCallback((index: number | null) => {
    setState(prev => ({
      ...prev,
      selectedFrameIndex: index,
      // Keep existing side selection; side is selected explicitly by page interactions
      selectedPageSide: prev.selectedPageSide
    }));
  }, []);

  const selectPageSide = useCallback((side: 'left' | 'right' | null) => {
    setState(prev => ({
      ...prev,
      selectedPageSide: side,
      selectedFrameIndex: null
    }));
  }, []);

  const requestFileUpload = useCallback((frameIndex?: number | null) => {
    // Also open the uploads drawer so the hidden file input (inside the panel) is available to be clicked
    setState(prev => ({ ...prev, filePickerRequestFrame: typeof frameIndex === 'number' ? frameIndex : null, isUploadsOpen: true }));
  }, []);

  const clearFilePickerRequest = useCallback(() => {
    setState(prev => ({ ...prev, filePickerRequestFrame: null }));
  }, []);

  const openUploadsDrawer = useCallback(() => {
    setState(prev => ({ ...prev, isUploadsOpen: true }));
  }, []);

  const closeUploadsDrawer = useCallback(() => {
    setState(prev => ({ ...prev, isUploadsOpen: false, selectionRequestFrame: null, filePickerRequestFrame: null }));
  }, []);

  const requestImageSelection = useCallback((frameIndex: number) => {
    setState(prev => ({ ...prev, isUploadsOpen: true, selectionRequestFrame: frameIndex }));
  }, []);

  const clearImageSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectionRequestFrame: null }));
  }, []);

  const setLayoutPreviewSide = useCallback((side: 'left' | 'right' | null) => {
    setState(prev => ({ ...prev, layoutPreviewSide: side }));
  }, []);

  const getActiveSideKey = (page: Page, selected: EditorState['selectedPageSide']): string => {
    // Cover pages don't use left/right selection; they use front/back.
    // If the selection is invalid for this page, default to a stable, expected key.
    if (page.type === 'cover') {
      if (selected && page.sides?.[selected]) return selected;
      return page.sides?.front ? 'front' : (Object.keys(page.sides ?? {})[0] ?? 'front');
    }

    // Inner spreads can honor left/right selection.
    if (selected && page.sides?.[selected]) return selected;

    // Fall back to first available side key.
    const keys = Object.keys(page.sides ?? {});
    return keys[0] ?? (page.type === 'right_only' ? 'right' : 'left');
  };

  // Pure validation function: returns true if ALL printable pages in the provided array
  // are complete according to the rules (skips inside_blank pages).
  // A page is complete when its required frames (if any) all have imageId set.


  // (helpers ensureImageState/cloneLayoutToSide are defined at module scope)

  const withUpdatedActiveSide = (
    prev: EditorState,
    updater: (page: Page, sideKey: string, side: PageSideState) => { page: Page; sideKey: string; side: PageSideState }
  ): EditorState => {
    const pages = [...prev.pages];
    const page = { ...pages[prev.activePageIndex] } as Page;
    const sideKey = getActiveSideKey(page, prev.selectedPageSide ?? null);
    const side = { ...(page.sides?.[sideKey] as PageSideState) };
    const updated = updater(page, sideKey, side);
    page.sides = { ...(page.sides ?? {}), [updated.sideKey]: updated.side };
    pages[prev.activePageIndex] = page;
    return { ...prev, pages };
  };

  const assignImageToFrame = useCallback((frameIndex: number, imageId: string) => {
    setState(prev => {
      const next = withUpdatedActiveSide(prev, (_page, sideKey, side) => {
        const images = [...(side.images ?? [])];
        while (images.length <= frameIndex) images.push(ensureImageState());
        images[frameIndex] = {
          ...images[frameIndex],
          imageId,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          rotation: 0,
          brightness: 0,
          contrast: 0
        };
        return { page: _page, sideKey, side: { ...side, images } };
      });
      return { ...next, selectedFrameIndex: frameIndex };
    });
  }, []);

  const removeImageFromFrame = useCallback((frameIndex: number) => {
    setState(prev => {
      const next = withUpdatedActiveSide(prev, (_page, sideKey, side) => {
        const images = [...(side.images ?? [])];
        if (frameIndex >= images.length) return { page: _page, sideKey, side };
        images[frameIndex] = {
          ...images[frameIndex],
          imageId: null,
          offsetX: 0,
          offsetY: 0,
          scale: 1,
          rotation: 0,
          brightness: 0,
          contrast: 0
        };
        return { page: _page, sideKey, side: { ...side, images } };
      });
      return { ...next, selectedFrameIndex: null };
    });
  }, []);

  const updateFrameOffset = useCallback((frameIndex: number, offsetX: number, offsetY: number) => {
    setState(prev => {
      return withUpdatedActiveSide(prev, (_page, sideKey, side) => {
        const images = [...(side.images ?? [])];
        while (images.length <= frameIndex) images.push(ensureImageState());
        images[frameIndex] = { ...images[frameIndex], offsetX, offsetY };
        return { page: _page, sideKey, side: { ...side, images } };
      });
    });
  }, []);

  const updateFrameAdjustments = useCallback((frameIndex: number, updates: Partial<ImageFrameState>) => {
    setState(prev => {
      return withUpdatedActiveSide(prev, (_page, sideKey, side) => {
        const images = [...(side.images ?? [])];
        while (images.length <= frameIndex) images.push(ensureImageState());
        images[frameIndex] = { ...images[frameIndex], ...updates };
        return { page: _page, sideKey, side: { ...side, images } };
      });
    });
  }, []);

  // side applies ONLY to the active page + active side (no shared references across pages/sides)
  const applyLayout = useCallback((layoutId: string, pageIndex?: number, side?: 'left' | 'right' | 'both' | null) => {
    setState(prev => {
      const targetIndex = typeof pageIndex === 'number' ? pageIndex : prev.activePageIndex;
      if (targetIndex < 0 || targetIndex >= prev.pages.length) return prev;

      const pages = [...prev.pages];
      const page = { ...pages[targetIndex] } as Page;

      // Find the layout to apply
      const allLayouts = [...innerLayouts, ...coverLayouts];
      const layout = allLayouts.find(l => l.id === layoutId);
      if (!layout) return prev;

      // Page-type enforcement: define allowed sides.
      const allowedSides = new Set<string>(
        page.type === 'cover'
          ? ['front', 'back']
          : page.type === 'inside_blank'
            ? []
            : page.type === 'right_only'
              ? ['right']
              : ['left', 'right']
      );

      // Reject any attempt to apply a layout to a side not allowed on this page.
      if (allowedSides.size === 0) return prev;

      // Determine which side to apply to.
      const applyToSide = (sideKey: string) => {
        const currentSide = { ...(page.sides?.[sideKey] as PageSideState) };
        const cloned = cloneLayoutToSide(layout);
        const nextSide: PageSideState = {
          ...currentSide,
          layoutId,
          frames: cloned.frames,
          images: cloned.images
        };
        page.sides = { ...(page.sides ?? {}), [sideKey]: nextSide };
      };

      // For right_only, always force right side only.
      if (page.type === 'right_only') {
        if (!allowedSides.has('right')) return prev;
        applyToSide('right');
      } else if (side === 'both') {
        // Spread pages: apply to both sides.
        for (const k of ['left', 'right']) {
          if (allowedSides.has(k)) applyToSide(k);
        }
      } else {
        let sideKey = side
          ? side
          : (prev.selectedPageSide && page.sides?.[prev.selectedPageSide] ? prev.selectedPageSide : Object.keys(page.sides ?? {})[0]);
        if (!sideKey) return prev;
        if (!allowedSides.has(sideKey)) return prev;
        applyToSide(sideKey);
      }

      pages[targetIndex] = page;
      return { ...prev, pages, selectedFrameIndex: null };
    });
  }, []);

  const applyCoverColor = useCallback((colorId: string, pageIndex?: number) => {
    setState(prev => {
      const targetIndex = typeof pageIndex === 'number' ? pageIndex : prev.activePageIndex;
      if (targetIndex < 0 || targetIndex >= prev.pages.length) return prev;
      
      const pages = [...prev.pages];
      const page = { ...pages[targetIndex] };
      if (page.type === 'cover') {
        page.colorId = colorId;
      }
      pages[targetIndex] = page;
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

  const addNewPage = useCallback((index?: number) => {
    setState(prev => {
      const insertIndex = typeof index === 'number' ? index : prev.pages.length;
      if (insertIndex <= 1) return prev;
      // Validate ALL previous pages (by page index order). If any previous printable page is incomplete, block creation.
      const previous = prev.pages.slice(0, insertIndex);
      if (!canAddNewPage(previous)) return prev;

      const pageType: Page['type'] = insertIndex === 2 ? 'right_only' : 'spread';

      const newPage: Page = {
  id: `page-${Date.now()}`,
  type: pageType,
  sides:
    pageType === 'right_only'
      ? {
          right: createDefaultInnerSide()
        }
      : {
          left: createDefaultInnerSide(),
          right: createDefaultInnerSide()
        },
  texts: []
};

      const pages = [...prev.pages];
      pages.splice(insertIndex, 0, newPage);
      return { ...prev, pages: normalizePages(pages) };
    });
  }, []);

  const removePage = useCallback((index?: number) => {
    setState(prev => {
      if (!prev.pages.length) return prev;
      const targetIndex = typeof index === 'number' ? index : prev.activePageIndex;

      // Never delete the cover (index 0). Also never delete page 2 (index 1) because
      // the printing rule requires it to be a right-only page.
      if (targetIndex <= 1) return prev;
      if (targetIndex >= prev.pages.length) return prev;

      const pages = [...prev.pages];
      pages.splice(targetIndex, 1);
      const normalized = normalizePages(pages);

      const nextActive = Math.min(targetIndex - 1, normalized.length - 1);
      return {
        ...prev,
        pages: normalized,
        activePageIndex: Math.max(0, nextActive),
        selectedFrameIndex: null,
        selectedPageSide: null,
        layoutPreviewSide: null
      };
    });
  }, []);

  const setFinalPdf = useCallback((pdf: EditorState['finalPdf']) => {
    setState((prev) => ({
      ...prev,
      finalPdf: pdf ?? null
    }));
  }, []);

  return (
    <EditorContext.Provider value={{
      state,
      addUploadedImage,
      setUploadedImages,
      removeUploadedImage,
      setActivePage,
      selectFrame,
      selectPageSide,
      requestFileUpload,
      clearFilePickerRequest,
      openUploadsDrawer,
      closeUploadsDrawer,
      requestImageSelection,
      clearImageSelection,
      assignImageToFrame,
      removeImageFromFrame,
      updateFrameOffset,
      updateFrameAdjustments,
      applyLayout,
      applyCoverColor,
      updateText,
      setLayoutPreviewSide,
      getImageById,
      addNewPage,
      removePage,
      setFinalPdf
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
