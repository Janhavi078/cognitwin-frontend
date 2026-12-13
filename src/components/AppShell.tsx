import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, History, LayoutDashboard, LineChart, LogOut, Settings, Stethoscope, Users } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../hooks/useAuth';

export function AppShell() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const isClin = user?.role === 'clinician';

  const items = isClin
    ? [
        { to: '/clinician', label: 'Patients', icon: Users, end: true },
        { to: '/settings', label: 'Settings', icon: Settings },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/assess', label: 'Assess', icon: Activity },
        { to: '/insights', label: 'Insights', icon: LineChart },
        { to: '/history', label: 'History', icon: History },
        { to: '/settings', label: 'Settings', icon: Settings },
      ];

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'
    }`;

  return (
    <div className="min-h-screen md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col border-r border-ink-200/70 bg-white/70 backdrop-blur px-4 py-6 sticky top-0 h-screen">
        <Logo className="px-2 mb-8" />
        <nav className="flex flex-col gap-1">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={linkCls}>
              <i.icon size={18} /> {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          {user?.demo && (
            <div className="mb-3 rounded-xl bg-gradient-to-br from-brand-50 to-sky-50 border border-brand-100 p-3 text-xs text-brand-900">
              <b>Demo Mode</b> is on. All data is simulated and stored only in this browser.
            </div>
          )}
          <div className="flex items-center gap-3 rounded-xl p-2">
            <span className="grid place-items-center h-9 w-9 rounded-full bg-brand-100 text-brand-700 font-bold text-sm">
              {isClin ? <Stethoscope size={16} /> : user?.name?.[0]?.toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-ink-500 capitalize">{user?.role}</p>
            </div>
            <button
              aria-label="Log out"
              className="p-2 rounded-lg text-ink-500 hover:bg-ink-100"
              onClick={() => {
                logout();
                nav('/');
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-ink-200/70 bg-white/80 backdrop-blur sticky top-0 z-30">
          <Logo size={28} />
          {user?.demo && <span className="chip bg-brand-50 text-brand-700">Demo</span>}
        </header>
        <main className="flex-1 px-4 md:px-10 py-6 md:py-10 pb-28 md:pb-10 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-ink-200/70 safe-bottom">
        <ul className="flex justify-around px-1 pt-1.5 pb-1.5">
          {items.map((i) => (
            <li key={i.to}>
              <NavLink
                to={i.to}
                end={i.end}
                className={({ isActive }) => `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold ${isActive ? 'text-brand-700' : 'text-ink-400'}`}
              >
                <i.icon size={20} />
                {i.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
