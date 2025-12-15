import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor, canAddNewPage } from '@/lib/editorContext';

export default function PageThumbnails() {
  const { state, setActivePage, addNewPage, removePage } = useEditor();

  const renderSchematic = (page: any, sideKey: string) => {
    const side = page.sides?.[sideKey];
    const frames = side?.frames ?? [];
    return (
      <div className="relative w-full h-full">
        {frames.map((f: any, i: number) => (
          <div
            key={f.id ?? i}
            className="absolute bg-gray-300 rounded-[2px]"
            style={{
              left: `${Math.round((f.x ?? 0) * 100)}%`,
              top: `${Math.round((f.y ?? 0) * 100)}%`,
              width: `${Math.round((f.w ?? 0) * 100)}%`,
              height: `${Math.round((f.h ?? 0) * 100)}%`
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-background px-3 h-full flex flex-col" data-testid="page-thumbnails">
      <div className="w-full overflow-x-auto flex-1 min-h-0 pt-2 pb-2">
        <div className="flex gap-4 px-1 items-center py-2">
          {state.pages.map((page, index) => (
            <div key={page.id} className="flex flex-col items-center gap-1">
              <button
                onClick={() => setActivePage(index)}
                className={`flex-shrink-0 rounded-md overflow-hidden transition-all ${
                  state.activePageIndex === index 
                    ? 'ring-2 ring-primary ring-offset-2' 
                    : 'hover:ring-2 hover:ring-muted-foreground/30'
                }`}
                data-testid={`thumbnail-page-${index}`}
              >
                {page.type === 'cover' ? (
                  <div className="flex w-[120px] h-[72px]">
                    <div className="bg-pink-100 border-r border-pink-200" style={{ width: '45%' }} />
                    <div className="bg-gradient-to-r from-pink-200 via-gray-300 to-pink-200" style={{ width: '10%' }} />
                    <div className="bg-pink-100 relative" style={{ width: '45%' }}>
                      <div className="absolute inset-1 bg-gray-300 m-1" style={{ top: 4, left: 4, right: 4, bottom: 12 }} />
                      <div className="absolute bottom-2 left-0 right-0 text-center">
                        <div className="text-[4px] font-serif">JOURNEYS</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  page.type === 'right_only' ? (
                    <div className="flex bg-gray-100 w-[120px] h-[72px]">
                      <div className="flex-1 flex items-center justify-center">
                        <div className="w-8 h-10">{renderSchematic(page, 'right')}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex bg-gray-100 w-[120px] h-[72px]">
                      <div className="flex-1 border-r border-gray-200 flex items-center justify-center">
                        <div className="w-8 h-10">{renderSchematic(page, 'left')}</div>
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <div className="w-8 h-10">{renderSchematic(page, 'right')}</div>
                      </div>
                    </div>
                  )
                )}
              </button>
              {page.type === 'cover' ? (
                <div className="flex justify-between w-full px-2 text-xs text-muted-foreground">
                  <span>Back</span>
                  <span>Front</span>
                </div>
              ) : <span className="text-xs text-muted-foreground">{index + 1}</span>}
            </div>
          ))}

          <div className="flex flex-col items-center gap-1">
            <Button 
              variant="outline" 
              size="icon"
              className="flex-shrink-0 w-[60px] h-[60px]"
              data-testid="button-add-page"
              onClick={() => addNewPage()}
              disabled={!canAddNewPage(state.pages)}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon"
              className="flex-shrink-0 w-[60px] h-[60px] text-muted-foreground"
              data-testid="button-delete-page"
              onClick={() => removePage()}
              disabled={state.activePageIndex <= 1 || state.pages.length <= 2}
            >
              <Trash2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
