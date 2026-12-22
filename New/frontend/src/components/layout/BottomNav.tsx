import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/dashboard', label: 'Home', icon: 'home' },
  { to: '/roadmap', label: 'Roadmap', icon: 'route' },
  { to: '/mentor', label: 'Mentor', icon: 'smart_toy' },
  { to: '/resources', label: 'Library', icon: 'menu_book' },
  { to: '/profile', label: 'Profile', icon: 'person_outline' },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 h-16 bg-surface-container-lowest border-t border-border grid grid-cols-5 items-center z-30 lg:hidden"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/dashboard'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 transition-colors duration-state-change ${
              isActive ? 'text-emerald-primary' : 'text-muted'
            }`
          }
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {item.icon}
          </span>
          <span className="font-label text-label-sm">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}