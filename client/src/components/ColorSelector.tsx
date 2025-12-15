import { useEditor } from '@/lib/editorContext';
import { coverColorOptions } from '@/lib/layouts';

export default function ColorSelector() {
  const { state, applyCoverColor } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  
  // Only show for cover pages
  if (activePage.type !== 'cover') {
    return null;
  }

  const currentColor = activePage.colorId || 'pink';

  return (
    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-border">
      <h3 className="text-xs font-medium text-foreground uppercase">Colors:</h3>
      <div className="grid grid-cols-3 gap-3">
        {coverColorOptions.map((color) => (
          <button
            key={color.id}
            onClick={() => applyCoverColor(color.id)}
            className={`h-12 rounded transition-all ${
              currentColor === color.id 
                ? 'ring-2 ring-offset-2 ring-gray-400' 
                : ''
            } ${color.bgColor}`}
            title={color.name}
            data-testid={`button-color-${color.id}`}
          >
          </button>
        ))}
      </div>
    </div>
  );
}
