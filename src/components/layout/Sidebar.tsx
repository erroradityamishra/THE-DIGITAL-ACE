import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: 'dashboard' },
  { to: '/profile', label: 'My Learning Profile', icon: 'person_outline' },
  { to: '/recommendations', label: 'AI Recommendations', icon: 'auto_awesome' },
  { to: '/roadmap', label: 'Learning Roadmap', icon: 'route' },
  { to: '/resources', label: 'Resource Library', icon: 'menu_book' },
  { to: '/mentor', label: 'AI Mentor', icon: 'smart_toy' },
  { to: '/progress', label: 'Progress Tracker', icon: 'trending_up' },
  { to: '/career', label: 'Career Guidance', icon: 'work_outline' },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-2.5 px-2 pt-1">
        <div className="w-8 h-8 rounded-full bg-focal text-surface flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">explore</span>
        </div>
        <div className="flex flex-col">
          <span className="font-display text-title-md text-text leading-none">DIGITAL ACE</span>
          <span className="font-label text-label-sm text-muted mt-0.5">Learning Companion</span>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                isActive
                  ? 'bg-mint text-text'
                  : 'text-muted hover:bg-border/60 hover:text-text'
              }`
            }
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-2 pt-4 border-t border-border">
        <NavLink
          to="/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3.5 py-2 rounded-full text-muted hover:bg-border/60 hover:text-text font-label text-label-md transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">settings</span>
          <span>Settings</span>
        </NavLink>
        <div className="px-3.5 py-3 rounded-lg bg-surface-container-low border border-border">
          <span className="font-label text-label-sm text-muted block">Active Track</span>
          <span className="font-label text-label-md text-text">Data Analyst · Sem 5</span>
        </div>
      </div>
    </div>
  );
}