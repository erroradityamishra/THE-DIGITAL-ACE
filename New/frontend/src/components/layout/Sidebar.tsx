import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', end: true },
  { to: '/profile', label: 'Learning Profile' },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/resources', label: 'Resources' },
  { to: '/mentor', label: 'AI Mentor' },
  { to: '/progress', label: 'Progress' },
  { to: '/career', label: 'Career Guidance' },
  { to: '/settings', label: 'Settings' },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div>
        <p className="px-3 text-lg font-bold tracking-tight">Digital ACE</p>
        <p className="px-3 text-xs text-muted">Find your next step.</p>
      </div>
      <nav aria-label="Main navigation">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `block rounded-control px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive ? 'bg-mint text-text' : 'text-muted hover:bg-border/60 hover:text-text'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
