import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { MobileDrawer } from './MobileDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';

export function AppShell({ children }: { children: ReactNode }) {
  useAuth(); // Provides auth context to children (Topbar uses it)
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuRef.current?.focus();
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <Topbar
        menuOpen={menuOpen}
        menuRef={menuRef}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <div className="flex pb-16 lg:pb-0">
        <aside className="hidden w-[260px] shrink-0 border-r border-border bg-surface lg:block">
          <Sidebar />
        </aside>

        <main id="main-content" className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <MobileDrawer open={menuOpen} menuRef={menuRef} onClose={closeMenu} />
      <BottomNav />
    </div>
  );
}