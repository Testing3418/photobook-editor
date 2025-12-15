interface SpineTextProps {
  value: string;
  letterSpacing?: number;
}

export default function SpineText({ value, letterSpacing = 1 }: SpineTextProps) {
  return (
    <div 
      className="flex items-center justify-center h-full"
      style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
    >
      <span
        className="text-xs font-medium text-gray-700 tracking-wider"
        style={{ letterSpacing: `${letterSpacing}px` }}
        data-testid="text-spine"
      >
        {value || 'Click to edit'}
      </span>
    </div>
  );
}
