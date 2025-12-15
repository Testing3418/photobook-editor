import { useEditor } from '@/lib/editorContext';
import { innerLayouts, coverLayouts } from '@/lib/layouts';
import { Button } from '@/components/ui/button';
import ColorSelector from './ColorSelector';

export default function LayoutSelector() {
  const { state, applyLayout } = useEditor();
  const activePage = state.pages[state.activePageIndex] ?? state.pages[0];
  if (!activePage) return null;

  // Only treat left/right as "selected" when the user explicitly chose a side.
  // If no side is selected on a spread, applying a layout should affect both pages.
  const side = state.selectedPageSide ?? null;
  const currentLayoutId = side ? activePage.sides?.[side]?.layoutId : undefined;
  
  // Choose layouts based on page type
  const isCoverPage = activePage.type === 'cover';
  const isInsideBlank = activePage.type === 'inside_blank';
  // For right_only and spread pages, we keep using the same innerLayouts list visually.
  const layouts = isCoverPage ? coverLayouts : innerLayouts;

  return (
    <div className="flex flex-col gap-3">
      {/* Only show layout options for inner pages, not for cover */}
      {!isCoverPage && !isInsideBlank && (
        <>
          <h3 className="text-sm font-medium text-foreground">Layouts:</h3>
          <div className="grid grid-cols-2 gap-2">
            {layouts.map((layout) => (
              <Button
                key={layout.id}
                onClick={() => {
                  // Spreads: default to applying to both sides when no side is selected.
                  if (!side && activePage.type === 'spread') {
                    applyLayout(layout.id, state.activePageIndex, 'both');
                    return;
                  }
                  applyLayout(layout.id, state.activePageIndex, side ?? undefined);
                }}
                variant={currentLayoutId === layout.id ? 'default' : 'outline'}
                className="h-auto flex flex-col items-center justify-center py-4 px-2"
                data-testid={`button-layout-${layout.id}`}
              >
                {/* Visual representation of layout */}
                <div className="w-full h-16 bg-muted rounded flex flex-wrap gap-1 p-1">
                  {layout.frames.map((frame, idx) => {
                    const width = `${frame.width}%`;
                    const height = `${frame.height}%`;
                    return (
                      <div
                        key={idx}
                        className="bg-gray-400 rounded border border-gray-500"
                        style={{
                          width,
                          height,
                          minWidth: '8px',
                          minHeight: '8px'
                        }}
                      />
                    );
                  })}
                </div>
              </Button>
            ))}
          </div>
        </>
      )}
      <ColorSelector />
    </div>
  );
}
