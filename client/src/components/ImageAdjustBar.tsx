import { RotateCw, Trash2, RefreshCw, LayoutGrid, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditor } from '@/lib/editorContext';
import { useState } from 'react';
import { coverColorOptions, innerLayouts } from '@/lib/layouts';

interface Props {
  frameIndex?: number;
  frameState?: {
    rotation: number;
  };
}

export default function ImageAdjustBar({ frameIndex, frameState }: Props) {
  const { updateFrameAdjustments, removeImageFromFrame, applyLayout, applyCoverColor, setLayoutPreviewSide, state, requestImageSelection } = useEditor();
  const [menuOpen, setMenuOpen] = useState<'layout' | 'color' | null>(null);

  const hasFrame = typeof frameIndex === 'number' && !!frameState;

  const rotate = () => {
    if (!hasFrame) return;
    const newRotation = (frameState.rotation + 90) % 360;
    updateFrameAdjustments(frameIndex, { rotation: newRotation });
  };

  const activePage = state.pages[state.activePageIndex] ?? state.pages[0];
  const isCover = activePage?.type === 'cover';
  if (!activePage) {
    return (
      <div className="relative w-full bg-card border border-border rounded-md p-3 shadow-sm flex items-center gap-4" data-testid="image-adjust-bar">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }

  const getRandomCoverColorIds = () => {
    const ids = coverColorOptions.map(o => o.id);
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    const count = Math.max(3, Math.min(4, ids.length));
    return shuffled.slice(0, count);
  };

  const [coverColorChoices, setCoverColorChoices] = useState<string[]>(() => getRandomCoverColorIds());

  // Determine which side we're targeting based on selected frame, otherwise selected page side.
  const selected = state.selectedFrameIndex;
  const side: 'left' | 'right' | undefined = (state.selectedPageSide ?? undefined) as any;

  // Layout hover preview currently only supports left/right spreads.
  const previewSide: 'left' | 'right' | null = side ?? null;

  const currentLayoutId = side ? activePage.sides?.[side]?.layoutId : undefined;

  const handleApplyLayout = (layoutId: string) => {
    if (side) {
      applyLayout(layoutId, undefined, side as any);
    } else {
      applyLayout(layoutId);
    }
    setMenuOpen(null);
  };

  const handleApplyCoverColor = (colorId: string) => {
    applyCoverColor(colorId);
    setMenuOpen(null);
  };

  const replace = () => {
    if (!hasFrame) return;
    // Prefer keeping the user in the same flow as empty-frame: either upload new or pick from uploads.
    // We trigger the uploads drawer selection mode; user can also upload new from there.
    requestImageSelection(frameIndex);
  };

  return (
    <div className="relative w-full bg-card border border-border rounded-md p-3 shadow-sm flex items-center gap-4" data-testid="image-adjust-bar">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={rotate}
          disabled={!hasFrame}
          data-testid="bar-rotate"
          className="rounded-md p-2"
          title={hasFrame ? 'Rotate' : 'Select an image to rotate'}
        >
          <RotateCw className="w-4 h-4" /> 
          <span>Rotate</span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={replace}
          disabled={!hasFrame}
          data-testid="bar-replace"
          className="rounded-md p-2"
          title={hasFrame ? 'Replace image' : 'Select an image to replace'}
        >
          <RefreshCw className="w-4 h-4" />
          <span>Replace</span>
        </Button>

        {!isCover && <Button
          size="sm"
          variant="outline"
          onClick={() => setMenuOpen((v) => (v === 'layout' ? null : 'layout'))}
          data-testid="bar-layout"
          className="rounded-md p-2"
          title="Change layout"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Layout</span>
        </Button>}

        {isCover && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCoverColorChoices(getRandomCoverColorIds());
              setMenuOpen((v) => (v === 'color' ? null : 'color'));
            }}
            data-testid="bar-color"
            className="rounded-md p-2"
            title="Change cover color"
          >
            <Palette className="w-4 h-4" />
            <span>Color</span>
          </Button>
        )}

        {menuOpen === 'layout' && (
          <div className="absolute mt-2 right-4 w-64 bg-white border border-border rounded shadow p-2 z-50">
            <div className="px-2 py-1 text-xs text-muted-foreground">
              Applies to: <span className="font-medium text-foreground">{side ?? 'both pages'}</span>
            </div>
            {innerLayouts.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`w-full text-left px-2 py-2 rounded text-sm flex items-center justify-between ${
                  l.id === currentLayoutId ? 'bg-muted/60 font-semibold' : 'hover:bg-muted'
                }`}
                onMouseEnter={() => setLayoutPreviewSide(previewSide)}
                onMouseLeave={() => setLayoutPreviewSide(null)}
                onClick={() => handleApplyLayout(l.id)}
                data-testid={`layout-${l.id}`}
              >
                <span>{l.name}</span>
                {l.id === currentLayoutId ? <span className="text-xs text-muted-foreground">Active</span> : null}
              </button>
            ))}
          </div>
        )}

        {isCover && menuOpen === 'color' && (
          <div className="absolute mt-2 right-4 w-56 bg-white border border-border rounded shadow p-2 z-50">
            <div className="px-2 py-1 text-xs text-muted-foreground">Cover color</div>
            {coverColorChoices.map((id) => {
              const opt = coverColorOptions.find(o => o.id === id);
              if (!opt) return null;
              const isActive = activePage.colorId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`w-full text-left px-2 py-2 rounded text-sm flex items-center justify-between ${
                    isActive ? 'bg-muted/60 font-semibold' : 'hover:bg-muted'
                  }`}
                  onClick={() => handleApplyCoverColor(opt.id)}
                  data-testid={`cover-color-${opt.id}`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`inline-block w-4 h-4 rounded border border-border ${opt.bgColor}`} />
                    <span>{opt.name}</span>
                  </span>
                  {isActive ? <span className="text-xs text-muted-foreground">Active</span> : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            if (!hasFrame) return;
            removeImageFromFrame(frameIndex);
          }}
          disabled={!hasFrame}
          data-testid="bar-delete"
          className="rounded-md px-3 py-2"
        >
          <Trash2 className="w-4 h-4 mr-2" />
        </Button>
      </div>
    </div>
  );
}
