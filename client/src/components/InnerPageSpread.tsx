import ImageFrame from './ImageFrame';
import { useEditor } from '@/lib/editorContext';

export default function InnerPageSpread() {
  const { state } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  
  return (
    <div className="flex flex-col items-center" data-testid="inner-page-spread">
      <div className="flex shadow-lg">
        <div 
          className="relative bg-gray-100 border border-gray-200"
          style={{ width: 300, height: 360 }}
          data-testid="inner-left"
        >
          <div className="absolute inset-4 border border-dashed border-gray-300" />
          <div className="absolute inset-8 flex items-center justify-center">
            <ImageFrame
              frameIndex={0}
              frameState={activePage.frames[0]}
              width={236}
              height={296}
            />
          </div>
        </div>

        <div 
          className="relative bg-gray-100 border border-gray-200"
          style={{ width: 300, height: 360 }}
          data-testid="inner-right"
        >
          <div className="absolute inset-4 border border-dashed border-gray-300" />
          <div className="absolute inset-8 flex items-center justify-center">
            <ImageFrame
              frameIndex={1}
              frameState={activePage.frames[1]}
              width={236}
              height={296}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-32 mt-4">
        <span className="text-sm text-muted-foreground" data-testid="label-left-page">Left Page</span>
        <span className="text-sm text-muted-foreground" data-testid="label-right-page">Right Page</span>
      </div>
    </div>
  );
}
