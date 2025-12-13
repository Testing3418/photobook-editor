export interface UploadedImage {
  id: string;
  src: string;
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

export interface Page {
  id: string;
  type: 'cover' | 'inner';
  frames: ImageFrameState[];
  texts: TextElement[];
}

export interface EditorState {
  pages: Page[];
  activePageIndex: number;
  uploadedImages: UploadedImage[];
  selectedFrameIndex: number | null;
}

export const createDefaultCoverPage = (): Page => ({
  id: 'cover',
  type: 'cover',
  frames: [
    { imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }
  ],
  texts: [
    { id: 'title', content: 'JOURNEYS', fontSize: 32, letterSpacing: 4 },
    { id: 'subtitle', content: 'SEPTEMBER 2023', fontSize: 12, letterSpacing: 2 },
    { id: 'spine', content: 'TEXT', fontSize: 10, letterSpacing: 1 }
  ]
});

export const createDefaultInnerPage = (index: number): Page => ({
  id: `page-${index}`,
  type: 'inner',
  frames: [
    { imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 },
    { imageId: null, scale: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0 }
  ],
  texts: []
});
