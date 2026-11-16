'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from 'fumadocs-ui/components/ui/popover';
import { type PointerEvent, type ReactNode, useRef, useState } from 'react';

const CLOSE_DELAY_MS = 150;

interface FieldProps {
  name: string;
  children: ReactNode;
}

// Hover opens it for mouse users; click/tap/Enter opens it everywhere else.
export function Field({ name, children }: FieldProps): ReactNode {
  const [open, setOpen] = useState(false);
  const hoverOpened = useRef(false);
  const skipRefocus = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function cancelClose(): void {
    clearTimeout(closeTimer.current);
  }

  function onEnter(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    cancelClose();
    if (!open) hoverOpened.current = true;
    setOpen(true);
  }

  function onLeave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || !hoverOpened.current) return;
    closeTimer.current = setTimeout(() => {
      skipRefocus.current = true;
      setOpen(false);
    }, CLOSE_DELAY_MS);
  }

  function onOpenChange(next: boolean): void {
    cancelClose();
    hoverOpened.current = false;
    setOpen(next);
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        className="cursor-help underline decoration-fd-muted-foreground
          decoration-dotted underline-offset-4"
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onClick={(event) => {
          // A click on a hover-opened popover pins it instead of closing it.
          if (hoverOpened.current) {
            event.preventDefault();
            hoverOpened.current = false;
          }
        }}
      >
        <code>{name}</code>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="max-w-80 bg-fd-popover p-3 leading-relaxed
          [&_a]:font-medium [&_a]:underline [&_a]:decoration-fd-primary
          [&_a]:underline-offset-4 dark:[&_code]:rounded-md
          dark:[&_code]:bg-fd-secondary dark:[&_code]:px-1
          dark:[&_code]:text-brand-pink"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => {
          // Refocusing the trigger would scroll back up from a followed link,
          // or dismiss the next field's popover the pointer just moved to.
          if (skipRefocus.current) event.preventDefault();
          skipRefocus.current = false;
        }}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('a')) {
            skipRefocus.current = true;
            onOpenChange(false);
          }
        }}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
