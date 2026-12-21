import { useEffect, useRef, type RefObject } from 'react';
import { handleFocusTrap } from '../../lib/focus';
import { Sidebar } from './Sidebar';

interface MobileDrawerProps {
  open: boolean;
  menuRef: RefObject<HTMLButtonElement>;
  onClose: () => void;
}

export function MobileDrawer({ open, menuRef, onClose }: MobileDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      handleFocusTrap(event, panelRef.current, document.activeElement);
    };

    document.addEventListener('keydown', handleKeyDown);
    panelRef.current?.querySelector<HTMLElement>('button, a')?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-text/40"
      />
      <div
        ref={panelRef}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-border bg-surface"
      >
        <button
          type="button"
          onClick={() => {
            onClose();
            menuRef.current?.focus();
          }}
          className="m-4 h-11 rounded-control border border-border px-4 font-semibold"
        >
          Close
        </button>
        <Sidebar onNavigate={onClose} />
      </div>
    </div>
  );
}
