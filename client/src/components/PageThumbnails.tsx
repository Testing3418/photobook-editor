import { ChevronRight, Plus, Trash2, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function PageThumbnails() {
  const { state, setActivePage } = useEditor();

  return (
    <div className="border-t border-border bg-background p-4" data-testid="page-thumbnails">
      <div className="flex items-center justify-end mb-2 gap-2">
        <LayoutGrid className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Organize pages</span>
      </div>

      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-3 pb-2">
          {state.pages.map((page, index) => (
            <button
              key={page.id}
              onClick={() => setActivePage(index)}
              className={`flex-shrink-0 rounded-md overflow-hidden transition-all ${
                state.activePageIndex === index 
                  ? 'ring-2 ring-primary ring-offset-2' 
                  : 'hover:ring-2 hover:ring-muted-foreground/30'
              }`}
              data-testid={`thumbnail-page-${index}`}
            >
              {page.type === 'cover' ? (
                <div className="flex" style={{ width: 100, height: 60 }}>
                  <div className="bg-pink-100 border-r border-pink-200" style={{ width: 45 }} />
                  <div className="bg-gradient-to-r from-pink-200 via-gray-300 to-pink-200" style={{ width: 10 }} />
                  <div className="bg-pink-100 relative" style={{ width: 45 }}>
                    <div className="absolute inset-1 bg-gray-300 m-1" style={{ top: 4, left: 4, right: 4, bottom: 12 }} />
                    <div className="absolute bottom-2 left-0 right-0 text-center">
                      <div className="text-[4px] font-serif">JOURNEYS</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex bg-gray-100" style={{ width: 100, height: 60 }}>
                  <div className="flex-1 border-r border-gray-200 flex items-center justify-center">
                    <div className="w-8 h-10 bg-gray-300" />
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <div className="w-8 h-10 bg-gray-300" />
                  </div>
                </div>
              )}
            </button>
          ))}

          <Button 
            variant="outline" 
            size="icon"
            className="flex-shrink-0 w-[60px] h-[60px]"
            data-testid="button-add-page"
          >
            <Plus className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="flex-shrink-0 w-[60px] h-[60px] text-muted-foreground"
            data-testid="button-delete-page"
          >
            <Trash2 className="w-5 h-5" />
          </Button>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <div className="flex gap-3 mt-1">
        {state.pages.map((page, index) => (
          <div 
            key={page.id} 
            className="flex-shrink-0 text-center text-xs text-muted-foreground"
            style={{ width: 100 }}
          >
            {page.type === 'cover' ? (
              <div className="flex justify-between px-1">
                <span>Back Cover</span>
                <span>Front Cover</span>
              </div>
            ) : (
              <span>Page {index}</span>
            )}
          </div>
        ))}
      </div>

      <div className="absolute right-4 top-1/2 -translate-y-1/2">
        <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-next-pages">
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
