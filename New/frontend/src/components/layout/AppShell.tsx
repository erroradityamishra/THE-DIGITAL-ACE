import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { MobileDrawer } from './MobileDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuRef.current?.focus();
  }, []);

  const handleSignOut = async () => {
    setSignOutError(null);
    try {
      await signOut();
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <Topbar
        email={user?.email ?? null}
        menuOpen={menuOpen}
        menuRef={menuRef}
        onOpenMenu={() => setMenuOpen(true)}
        onSignOut={handleSignOut}
      />

      <div className="flex">
        <aside className="hidden w-[260px] shrink-0 border-r border-border bg-surface lg:block">
          <Sidebar />
        </aside>

        <main id="main-content" className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8">
          {signOutError ? (
            <div role="alert" className="mb-6 rounded-card border border-danger bg-surface p-4 text-sm text-danger">
              {signOutError}
            </div>
          ) : null}
          {children}
        </main>
      </div>

      <MobileDrawer open={menuOpen} menuRef={menuRef} onClose={closeMenu} />
    </div>
  );
}
