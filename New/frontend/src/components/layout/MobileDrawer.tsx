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
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) {
      previousActiveElement.current?.focus();
      return;
    }

    previousActiveElement.current = document.activeElement as HTMLElement;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        handleFocusTrap(event, panelRef.current, document.activeElement);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    });

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-text/40 animate-in fade-in duration-200"
      />
      <div
        ref={panelRef}
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-border bg-surface animate-in slide-in-from-left-full duration-200"
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="font-display text-title-md text-text">Navigation</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              menuRef.current?.focus();
            }}
            className="p-2 rounded-full text-muted hover:text-text hover:bg-surface-container-low transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focal"
            aria-label="Close navigation"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </div>
        <Sidebar onNavigate={onClose} />
      </div>
    </div>
  );
}