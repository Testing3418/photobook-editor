export interface UploadedImage {
  id: string;
  src: string;
  publicId?: string;
  secureUrl?: string;
  name: string;
  width: number;
  height: number;
}

export interface ImageFrameState {
  imageId: string | null;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  brightness: number;
  contrast: number;
}

export interface TextElement {
  id: string;
  content: string;
  fontSize: number;
  letterSpacing: number;
}

export interface FrameRect {
  id: string;
  // Normalized coordinates (0..1) relative to the printable area of the side.
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PageSideState {
  layoutId: string;
  // Frame geometry owned by this side (never shared across pages/sides)
  frames: FrameRect[];
  // Per-frame image + adjustment state (same length/order as frames)
  images: ImageFrameState[];
}

export type PageSides = Record<string, PageSideState>;

export interface Page {
  id: string;
  type: 'cover' | 'inside_blank' | 'right_only' | 'spread';
  colorId?: string; // for cover pages
  // Per-side editable layout state.
  sides: PageSides;
  texts: TextElement[];
}

export interface EditorState {
  pages: Page[];
  activePageIndex: number;
  uploadedImages: UploadedImage[];
  // Final output persistence (Cloudinary): once a PDF is generated and uploaded,
  // we persist ONLY the PDF reference locally. Layouts and images remain local/disposable.
  finalPdf?: {
    publicId: string;
    secureUrl: string;
    uploadedAt: number;
  } | null;
  selectedFrameIndex: number | null;
  // Which side of the current spread is selected (for per-side layout changes)
  selectedPageSide?: 'left' | 'right' | null;
  // If non-null, UI requested the file picker for a given frame index
  filePickerRequestFrame?: number | null;
  // Whether the uploads drawer is open (drawer overlays from right)
  isUploadsOpen?: boolean;
  // If non-null, UI requested selection from already uploaded images for this frame
  selectionRequestFrame?: number | null;
  // Temporary preview to indicate which side (left/right) a layout will apply to while hovering
  layoutPreviewSide?: 'left' | 'right' | null;
}

export const createDefaultCoverPage = (): Page => ({
  id: 'cover',
  type: 'cover',
  colorId: 'pink',
  sides: {
    back: {
      layoutId: 'cover_back_1',
      frames: [],
      images: []
    },
    front: {
      layoutId: 'cover_front_1',
      frames: [{ id: 'f1', x: 0, y: 0, w: 1, h: 0.62 }],
      images: [{ imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }]
    }
  },
  texts: [
    { id: 'title', content: 'JOURNEYS', fontSize: 32, letterSpacing: 4 },
    { id: 'subtitle', content: 'SEPTEMBER 2023', fontSize: 12, letterSpacing: 2 },
    { id: 'spine', content: 'TEXT', fontSize: 10, letterSpacing: 1 }
  ]
});

export const createDefaultInnerPage = (index: number): Page => ({
  id: `page-${index}`,
  // Page printing rule: page index 2 (first inner page) is always right-only.
  // In this app, `index` starts at 1 for the first inner page.
  type: index === 1 ? 'right_only' : 'spread',
  sides: index === 1
    ? {
        right: {
          layoutId: 'single-full',
          frames: [{ id: 'f1', x: 0.05, y: 0.05, w: 0.9, h: 0.9 }],
          images: [{ imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }]
        }
      }
    : {
        left: {
          layoutId: 'single-full',
          frames: [{ id: 'f1', x: 0.05, y: 0.05, w: 0.9, h: 0.9 }],
          images: [{ imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }]
        },
        right: {
          layoutId: 'single-full',
          frames: [{ id: 'f1', x: 0.05, y: 0.05, w: 0.9, h: 0.9 }],
          images: [{ imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }]
        }
      },
  texts: []
});
