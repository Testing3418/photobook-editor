import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface TextEditDialogValue {
  text: string;
  letterSpacing?: number;
}

interface TextEditDialogProps {
  open: boolean;
  title?: string;
  initial: TextEditDialogValue;
  showLetterSpacing?: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (value: TextEditDialogValue) => void;
}

export default function TextEditDialog({
  open,
  title = 'Edit text',
  initial,
  showLetterSpacing = false,
  onOpenChange,
  onApply,
}: TextEditDialogProps) {
  const [text, setText] = useState(initial.text ?? '');
  const [letterSpacing, setLetterSpacing] = useState<number | ''>(
    initial.letterSpacing ?? ''
  );

  useEffect(() => {
    if (!open) return;
    setText(initial.text ?? '');
    setLetterSpacing(initial.letterSpacing ?? '');
  }, [open, initial.text, initial.letterSpacing]);

  const canApply = useMemo(() => text.trim().length > 0, [text]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" onPointerDown={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="text-edit-input">Text</Label>
            <Input
              id="text-edit-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoFocus
            />
          </div>

          {showLetterSpacing && (
            <div className="grid gap-2">
              <Label htmlFor="text-edit-letterspacing">Letter spacing (px)</Label>
              <Input
                id="text-edit-letterspacing"
                inputMode="decimal"
                value={letterSpacing}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === '') return setLetterSpacing('');
                  const n = Number(raw);
                  if (!Number.isFinite(n)) return;
                  setLetterSpacing(n);
                }}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            type="button"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              onApply({
                text,
                letterSpacing:
                  letterSpacing === '' ? undefined : Number(letterSpacing),
              });
              onOpenChange(false);
            }}
            type="button"
            disabled={!canApply}
          >
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
