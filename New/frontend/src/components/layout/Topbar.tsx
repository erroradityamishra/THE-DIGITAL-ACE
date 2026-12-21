import type { RefObject } from 'react';

interface TopbarProps {
  email: string | null;
  menuOpen: boolean;
  menuRef: RefObject<HTMLButtonElement>;
  onOpenMenu: () => void;
  onSignOut: () => void;
}

export function Topbar({ email, menuOpen, menuRef, onOpenMenu, onSignOut }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b border-border bg-surface px-4 sm:px-6">
      <button
        ref={menuRef}
        type="button"
        aria-label="Open navigation"
        aria-expanded={menuOpen}
        aria-controls="mobile-nav"
        onClick={onOpenMenu}
        className="h-11 rounded-control border border-border px-4 font-semibold lg:hidden"
      >
        Menu
      </button>
      <p className="font-heading text-base font-semibold">Digital ACE</p>
      <div className="ml-auto flex items-center gap-4">
        <span className="hidden text-sm text-muted sm:block">Signed in as {email ?? 'student'}</span>
        <button
          type="button"
          onClick={onSignOut}
          className="h-11 rounded-control border border-border px-4 text-sm font-semibold hover:bg-border/60"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
