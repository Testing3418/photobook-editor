import type { Page, PageSideState, UploadedImage } from './types';

export type PrintableSide = 'front' | 'right' | 'left' | 'back_cover' | 'spine';

export type PrintableSequenceItem = {
  pageIndex: number;
  side: PrintableSide;
  layout: string;
  images: {
    imageId: string;
    scale: number;
    offsetX: number;
    offsetY: number;
    rotation: number;
    brightness: number;
    contrast: number;
    frame: { x: number; y: number; w: number; h: number };
  }[];
  texts?: { id: string; content: string; fontSize: number; letterSpacing: number }[];
};

export function getPrintableSequence(pages: Page[]): PrintableSequenceItem[] {
  const out: PrintableSequenceItem[] = [];

  for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
    const p = pages[pageIndex];
    if (!p || p.type === 'inside_blank') continue;

    if (p.type === 'cover') {
      const front = (p.sides?.front as PageSideState | undefined) ?? undefined;
      if (front) {
        out.push({
          pageIndex,
          side: 'front',
          layout: front.layoutId ?? '',
          images: (front.frames ?? []).map((f, i) => {
            const img = front.images?.[i];
            return {
              imageId: img?.imageId ?? '',
              scale: img?.scale ?? 1,
              offsetX: img?.offsetX ?? 0,
              offsetY: img?.offsetY ?? 0,
              rotation: img?.rotation ?? 0,
              brightness: img?.brightness ?? 0,
              contrast: img?.contrast ?? 0,
              frame: { x: f.x, y: f.y, w: f.w, h: f.h }
            };
          }),
          texts: p.texts
        });
      }

      const back = (p.sides?.back as PageSideState | undefined) ?? undefined;
      // back_cover is printable IFF it has frames (otherwise it's intentionally blank)
      if (back && (back.frames?.length ?? 0) > 0) {
        out.push({
          pageIndex,
          side: 'back_cover',
          layout: back.layoutId ?? '',
          images: (back.frames ?? []).map((f, i) => {
            const img = back.images?.[i];
            return {
              imageId: img?.imageId ?? '',
              scale: img?.scale ?? 1,
              offsetX: img?.offsetX ?? 0,
              offsetY: img?.offsetY ?? 0,
              rotation: img?.rotation ?? 0,
              brightness: img?.brightness ?? 0,
              contrast: img?.contrast ?? 0,
              frame: { x: f.x, y: f.y, w: f.w, h: f.h }
            };
          }),
          texts: p.texts
        });
      }

      // Spine is part of the cover spread preview. Export it as its own PDF page so
      // print output can include the cover spine section.
      out.push({
        pageIndex,
        side: 'spine' as any,
        layout: 'spine',
        images: [],
        texts: p.texts
      } as any);

      continue;
    }

    if (p.type === 'right_only') {
      const right = (p.sides?.right as PageSideState | undefined) ?? undefined;
      if (!right) continue;
      out.push({
        pageIndex,
        side: 'right',
        layout: right.layoutId ?? '',
        images: (right.frames ?? []).map((f, i) => {
          const img = right.images?.[i];
          return {
            imageId: img?.imageId ?? '',
            scale: img?.scale ?? 1,
            offsetX: img?.offsetX ?? 0,
            offsetY: img?.offsetY ?? 0,
            rotation: img?.rotation ?? 0,
            brightness: img?.brightness ?? 0,
            contrast: img?.contrast ?? 0,
            frame: { x: f.x, y: f.y, w: f.w, h: f.h }
          };
        }),
        texts: p.texts
      });
      continue;
    }

    if (p.type === 'spread') {
      const left = (p.sides?.left as PageSideState | undefined) ?? undefined;
      const right = (p.sides?.right as PageSideState | undefined) ?? undefined;
      if (left) {
        out.push({
          pageIndex,
          side: 'left',
          layout: left.layoutId ?? '',
          images: (left.frames ?? []).map((f, i) => {
            const img = left.images?.[i];
            return {
              imageId: img?.imageId ?? '',
              scale: img?.scale ?? 1,
              offsetX: img?.offsetX ?? 0,
              offsetY: img?.offsetY ?? 0,
              rotation: img?.rotation ?? 0,
              brightness: img?.brightness ?? 0,
              contrast: img?.contrast ?? 0,
              frame: { x: f.x, y: f.y, w: f.w, h: f.h }
            };
          }),
          texts: p.texts
        });
      }
      if (right) {
        out.push({
          pageIndex,
          side: 'right',
          layout: right.layoutId ?? '',
          images: (right.frames ?? []).map((f, i) => {
            const img = right.images?.[i];
            return {
              imageId: img?.imageId ?? '',
              scale: img?.scale ?? 1,
              offsetX: img?.offsetX ?? 0,
              offsetY: img?.offsetY ?? 0,
              rotation: img?.rotation ?? 0,
              brightness: img?.brightness ?? 0,
              contrast: img?.contrast ?? 0,
              frame: { x: f.x, y: f.y, w: f.w, h: f.h }
            };
          }),
          texts: p.texts
        });
      }
    }
  }

  return out;
}

export function validatePrintableSequence(sequence: PrintableSequenceItem[]): void {
  for (const item of sequence) {
    // Sides with no frames are allowed (intentionally blank), except: if there ARE frames, all require images.
    for (let i = 0; i < item.images.length; i++) {
      const entry = item.images[i];
      if (!entry.imageId) {
        throw new Error(`Missing required image for pageIndex=${item.pageIndex} side=${item.side} frame=${i}`);
      }
    }
  }
}

export type PrintRenderSpec = {
  widthIn: number;
  heightIn: number;
  dpi: number;
  background?: string; // CSS color
};

export type PrintDomCaptureHandles = {
  /** Exactly the DOM node to capture (already sized to base pixels). */
  node: HTMLElement;
  /** Base width/height in CSS pixels for the capture node. */
  baseWidthPx: number;
  baseHeightPx: number;
};

function clamp01(v: number) {
  if (v < -1) return -1;
  if (v > 1) return 1;
  return v;
}

function applyBrightnessContrast(ctx: CanvasRenderingContext2D, brightness: number, contrast: number) {
  // Existing editor state stores brightness/contrast roughly as [-1..1] (currently adjusted by UI sliders).
  // We map it to CSS filter percentages.
  const b = clamp01(brightness);
  const c = clamp01(contrast);
  const brightnessPct = 100 + b * 100;
  const contrastPct = 100 + c * 100;
  ctx.filter = `brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}


export async function renderPrintableSideToCanvas(args: {
  item: PrintableSequenceItem;
  uploadedImages: UploadedImage[];
  spec?: Partial<PrintRenderSpec>;
  dom?: PrintDomCaptureHandles;
}): Promise<HTMLCanvasElement> {
  void args;
  throw new Error('Frontend print/PDF rendering is disabled');

}


export async function exportPrintablePdf(args: {
  pages: Page[];
  uploadedImages: UploadedImage[];
  spec?: Partial<PrintRenderSpec>;
}): Promise<Uint8Array> {
  void args;
  throw new Error('Frontend PDF export is disabled');
}
