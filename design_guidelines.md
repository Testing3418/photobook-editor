# Photo Book Cover Editor - Design Guidelines

## Design Approach: Functional Utility-First

This is a web application focused on **complex interaction logic over visual polish**. Design should match the screenshot layout exactly while using minimal Tailwind styling.

## Layout Structure

### Canvas Area (Center)
**Cover Page Spread:**
- Three-panel layout: Back Cover (left, pink) | Spine (center narrow) | Front Cover (right, pink)
- Grey dashed image frame ONLY on front cover
- Safe-area dashed guides overlay
- Labels below canvas: "Back Cover" and "Front Cover"

**Inner Pages:**
- Single page or two-page spread (left + right)
- NO spine on inner pages
- Grey dashed image frames for photo placement
- Safe-area dashed guides

### Left Sidebar
- Upload panel for file selection
- Thumbnail display of uploaded images
- Drag source for images

### Bottom Strip
- Page thumbnails (horizontal)
- Active page highlighting
- Visual distinction between cover and inner pages

## Typography

**Title Text (Editable):**
- "JOURNEYS" - Serif font, large size
- Click to edit inline

**Subtitle Text (Editable):**
- "SEPTEMBER 2023" - Smaller serif
- Click to edit inline

**Spine Text (Cover Only):**
- Vertical orientation
- Centered in narrow spine column
- Adjustable letter spacing
- Editable on click

## Component Specifications

### Image Frames
- Grey dashed border (#999 or similar)
- Clips overflow (overflow: hidden)
- Maintains aspect ratio of dropped images
- Drop target visual feedback (subtle)

### Image Editing Controls
When image selected, show simple controls:
- Brightness slider: -100 to +100
- Contrast slider: -100 to +100  
- Rotation: 90° increment buttons or slider
- Controls positioned near selected frame

### Upload Panel
- Clear drop zone area
- File input button
- Thumbnail grid of uploaded images
- Each thumbnail draggable

### Page Thumbnails
- Small preview of each page
- Border highlight on active page
- Cover page visually distinct (show all three panels)

## Interaction States

**Drop Zones:**
- Valid drop target (grey frame): Show acceptance indicator
- Invalid drop area (pink): Show rejection/no-drop cursor

**Selected Image:**
- Subtle selection indicator on frame
- Show editing controls

**Editable Text:**
- Subtle underline or border on hover
- Input mode on click

## Spacing & Proportions

**Match Screenshot Exactly:**
- Canvas proportions matching provided screenshot
- Spine width: narrow vertical strip
- Back/Front covers: equal width
- Image frames: positioned as shown

**Minimal Padding:**
- Functional spacing using Tailwind units (p-2, p-4, gap-4)
- Canvas centered with reasonable margins
- Sidebar: compact, functional layout

## Color Palette (Minimal)

- Pink background: Use Tailwind pink-200 or similar pastel
- Grey frame borders: Tailwind gray-400 dashed
- White/light grey: App background
- Accent: Minimal use for active states

## No Animations

Avoid unnecessary animations - focus on immediate, functional interactions.

## Accessibility

- Clickable text elements clearly indicated
- Drag operations keyboard-accessible would be ideal (low priority)
- Sufficient contrast for text on pink backgrounds

## Images

No hero images or decorative imagery - this is a functional tool. Only user-uploaded photos appear in designated grey frames.