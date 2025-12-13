import ImageFrame from './ImageFrame';
import EditableText from './EditableText';
import SpineText from './SpineText';
import { useEditor } from '@/lib/editorContext';

export default function CoverSpread() {
  const { state, updateText } = useEditor();
  const activePage = state.pages[state.activePageIndex];
  
  const titleText = activePage.texts.find(t => t.id === 'title');
  const subtitleText = activePage.texts.find(t => t.id === 'subtitle');
  const spineText = activePage.texts.find(t => t.id === 'spine');

  return (
    <div className="flex flex-col items-center" data-testid="cover-spread">
      <div className="flex shadow-lg">
        <div 
          className="relative bg-pink-100 border border-pink-200"
          style={{ width: 300, height: 360 }}
          data-testid="cover-back"
        >
          <div className="absolute inset-4 border border-dashed border-pink-300" />
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-500 italic text-sm">
            Odd Giraffe
          </div>
          <div className="absolute bottom-8 right-8">
            <div className="w-12 h-4 bg-gray-800 flex items-center justify-center">
              <div className="flex gap-[1px]">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="w-[2px] h-2 bg-white" style={{ height: i % 2 === 0 ? '8px' : '4px' }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div 
          className="relative bg-gradient-to-r from-pink-200 via-gray-300 to-pink-200 flex items-center justify-center"
          style={{ width: 40, height: 360 }}
          data-testid="cover-spine"
        >
          {spineText && (
            <SpineText
              value={spineText.content}
              onChange={(val) => updateText('spine', val)}
              letterSpacing={spineText.letterSpacing}
            />
          )}
        </div>

        <div 
          className="relative bg-pink-100 border border-pink-200"
          style={{ width: 300, height: 360 }}
          data-testid="cover-front"
        >
          <div className="absolute inset-4 border border-dashed border-pink-300" />
          
          <div className="absolute top-8 left-8 right-8 bottom-24 flex items-center justify-center">
            <ImageFrame
              frameIndex={0}
              frameState={activePage.frames[0]}
              width={236}
              height={200}
            />
          </div>

          <div className="absolute bottom-12 left-0 right-0 text-center">
            {titleText && (
              <EditableText
                value={titleText.content}
                onChange={(val) => updateText('title', val)}
                className="font-serif text-2xl tracking-widest text-gray-800 block"
                style={{ letterSpacing: `${titleText.letterSpacing}px` }}
                testId="text-title"
              />
            )}
            {subtitleText && (
              <EditableText
                value={subtitleText.content}
                onChange={(val) => updateText('subtitle', val)}
                className="text-xs tracking-wider text-gray-600 mt-1 block"
                style={{ letterSpacing: `${subtitleText.letterSpacing}px` }}
                testId="text-subtitle"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-32 mt-4">
        <span className="text-sm text-muted-foreground" data-testid="label-back-cover">Back Cover</span>
        <span className="text-sm text-muted-foreground" data-testid="label-front-cover">Front Cover</span>
      </div>
    </div>
  );
}
