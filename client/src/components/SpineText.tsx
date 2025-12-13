import EditableText from './EditableText';

interface SpineTextProps {
  value: string;
  onChange: (value: string) => void;
  letterSpacing?: number;
}

export default function SpineText({ value, onChange, letterSpacing = 1 }: SpineTextProps) {
  return (
    <div 
      className="flex items-center justify-center h-full"
      style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
    >
      <EditableText
        value={value}
        onChange={onChange}
        className="text-xs font-medium text-gray-700 tracking-wider"
        style={{ letterSpacing: `${letterSpacing}px` }}
        testId="text-spine"
      />
    </div>
  );
}
