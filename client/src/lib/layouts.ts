export interface LayoutFrame {
  // percentages relative to the inner content area (0-100)
  x: number; // left percent
  y: number; // top percent
  width: number; // percent width
  height: number; // percent height
}

export interface Layout {
  id: string;
  name: string;
  frames: LayoutFrame[];
}

// Inner page layouts - 6 core templates
export const innerLayouts: Layout[] = [
  {
    id: 'single-full',
    name: 'Single Full Image',
    frames: [
      { x: 5, y: 5, width: 90, height: 90 }
    ]
  },
  {
    id: 'single-caption',
    name: 'Single with Caption',
    frames: [
      { x: 5, y: 5, width: 90, height: 70 }
    ]
  },
  {
    id: 'two-vertical',
    name: 'Two Vertical',
    frames: [
      { x: 5, y: 5, width: 42, height: 90 },
      { x: 53, y: 5, width: 42, height: 90 }
    ]
  },
  {
    id: 'two-horizontal',
    name: 'Two Horizontal',
    frames: [
      { x: 5, y: 5, width: 90, height: 42 },
      { x: 5, y: 52, width: 90, height: 42 }
    ]
  },
  {
    id: 'three-images',
    name: 'Three Images',
    frames: [
      { x: 5, y: 5, width: 42, height: 40 },
      { x: 53, y: 5, width: 42, height: 40 },
      { x: 5, y: 48, width: 90, height: 47 }
    ]
  },
  {
    id: 'four-grid',
    name: 'Four Grid',
    frames: [
      { x: 5, y: 5, width: 42, height: 42 },
      { x: 53, y: 5, width: 42, height: 42 },
      { x: 5, y: 52, width: 42, height: 42 },
      { x: 53, y: 52, width: 42, height: 42 }
    ]
  }
];

// Cover layout variants with different color options
export const coverLayouts: Layout[] = [
  {
    id: 'default-cover',
    name: 'Default',
    frames: [
      { x: 0, y: 0, width: 100, height: 62 }
    ]
  }
];

export interface LayoutColorOption {
  id: string;
  name: string;
  bgColor: string;
  textColor: string;
}

export const coverColorOptions: LayoutColorOption[] = [
  { id: 'pink', name: 'Pink', bgColor: 'bg-pink-100', textColor: 'text-gray-800' },
  { id: 'purple', name: 'Purple', bgColor: 'bg-purple-100', textColor: 'text-gray-800' },
  { id: 'blue', name: 'Blue', bgColor: 'bg-blue-100', textColor: 'text-gray-800' },
  { id: 'mint', name: 'Mint', bgColor: 'bg-emerald-100', textColor: 'text-gray-800' },
  { id: 'cream', name: 'Cream', bgColor: 'bg-amber-50', textColor: 'text-gray-900' },
  { id: 'gray', name: 'Gray', bgColor: 'bg-gray-100', textColor: 'text-gray-900' }
];

export const defaultInnerLayout = innerLayouts[0]; // two-column
export const defaultCoverLayout = coverLayouts[0];
