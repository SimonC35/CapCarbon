import { Outlet, NavLink, useNavigate } from 'react-router-dom';

export function AppShell() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-chalk">
      {/* Top header */}
      <header className="sticky top-0 z-50 bg-ink text-chalk border-b-3 border-ink">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="font-display font-bold text-lg tracking-tight hover:text-lime transition-colors"
          >
            🌿 CarbonSite
          </button>
          <nav className="hidden sm:flex items-center gap-4 text-sm font-display font-bold">
            <NavLink
              to="/sites"
              className={({ isActive }) =>
                isActive ? 'text-lime' : 'text-chalk/70 hover:text-chalk transition-colors'
              }
            >
              My Sites
            </NavLink>
            <button
              onClick={() => navigate('/sites/new')}
              className="btn-lime text-sm py-1.5 px-4"
            >
              + New Site
            </button>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 animate-fade-in">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden sticky bottom-0 bg-ink border-t-3 border-ink flex">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-lime' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">⌂</span>
          Home
        </NavLink>
        <NavLink
          to="/sites"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-lime' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">◫</span>
          Sites
        </NavLink>
        <NavLink
          to="/sites/new"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-lime' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">＋</span>
          New
        </NavLink>
      </nav>
    </div>
  );
}
