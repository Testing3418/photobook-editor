# Photo Book Cover Editor

## Overview

A web-based photo book cover editor that allows users to create and customize photo book covers and inner pages. Users can upload images, drag them onto designated frame areas, pan/adjust images within frames, and edit text elements. The application focuses on complex interaction logic (drag-and-drop, image panning, inline text editing) over visual polish.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Routing**: Wouter (lightweight React router)
- **State Management**: React Context API (`EditorProvider` in `lib/editorContext.tsx`)
- **Data Fetching**: TanStack Query (React Query) - available but minimally used as this is primarily a client-side app

### Component Structure
- `PhotoBookEditor` - Main container component
- `EditorCanvas` - Central canvas area displaying the active page spread
- `CoverSpread` - Three-panel layout (Back Cover, Spine, Front Cover) for cover pages
- `InnerPageSpread` - Two-page layout for inner pages
- `ImageFrame` - Handles image drop zones, panning, and clipping
- `EditableText` / `SpineText` - Inline text editing components
- `UploadPanel` - Left sidebar for image uploads and thumbnails
- `PageThumbnails` - Bottom navigation for page selection
- `ImageAdjustControls` - Brightness, contrast, rotation adjustments

### State Structure
The editor state (`EditorState`) contains:
- `pages` - Array of page objects (cover or inner type)
- `activePageIndex` - Currently displayed page
- `uploadedImages` - User-uploaded images available for placement
- `selectedFrameIndex` - Currently selected image frame

Each page contains:
- `frames` - Image placement areas with position/adjustment data
- `texts` - Editable text elements (title, subtitle, spine text)

### Drag and Drop
- Native HTML5 drag-and-drop API (dataTransfer)
- Images can only be dropped into grey frame areas, not pink background areas
- Frame clipping prevents image overflow

### Build System
- **Dev Server**: Vite with React plugin
- **Production Build**: Vite for client, esbuild for server bundling
- **Path Aliases**: `@/` for client source, `@shared/` for shared code

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Purpose**: Minimal - serves static files and provides API structure
- **Storage**: In-memory storage interface (`MemStorage`) with PostgreSQL schema defined for future use

### Database Schema
- Uses Drizzle ORM with PostgreSQL configuration
- Currently defines a `users` table (id, username, password)
- Schema validation via drizzle-zod
- Database not actively used - editor state is client-side only

## External Dependencies

### UI Components
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Radix UI**: Accessible component primitives (dialog, popover, slider, etc.)
- **Lucide React**: Icon library

### Database (Prepared but not active)
- **Drizzle ORM**: SQL query builder and ORM
- **PostgreSQL**: Target database (via `connect-pg-simple`)
- Schema ready in `shared/schema.ts`, push via `npm run db:push`

### Build Tools
- **Vite**: Frontend dev server and bundler
- **esbuild**: Server bundling for production
- **TypeScript**: Type checking across client, server, and shared code

### Runtime
- Node.js with ES modules (`"type": "module"`)
- Environment variable `DATABASE_URL` required for database features