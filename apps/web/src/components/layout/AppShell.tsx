import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function AppShell() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-chalk">
      {/* Top header */}
      <header className="sticky top-0 z-50 bg-ink text-chalk border-b-3 border-ink">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="font-display font-bold text-lg tracking-tight hover:text-capgemini-vibrant transition-colors"
          >
            🌿 CarbonSite
          </button>
          <nav className="hidden sm:flex items-center gap-4 text-sm font-display font-bold">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'text-capgemini-vibrant' : 'text-chalk/70 hover:text-chalk transition-colors'
              }
            >
              Tableau de bord
            </NavLink>
            <NavLink
              to="/sites"
              className={({ isActive }) =>
                isActive ? 'text-capgemini-vibrant' : 'text-chalk/70 hover:text-chalk transition-colors'
              }
            >
              Sites
            </NavLink>
            <NavLink
              to="/compare"
              className={({ isActive }) =>
                isActive ? 'text-capgemini-vibrant' : 'text-chalk/70 hover:text-chalk transition-colors'
              }
            >
              Comparer
            </NavLink>
            <button
              onClick={() => navigate('/sites/new')}
              className="btn-capgemini-vibrant text-sm py-1.5 px-4"
            >
              + Nouveau
            </button>
            {user && (
              <div className="flex items-center gap-2 border-l-2 border-chalk/20 pl-4">
                <span className="text-chalk/60 text-xs font-body">{user.name}</span>
                <button
                  onClick={logout}
                  className="text-xs text-chalk/40 hover:text-capgemini-blue transition-colors font-display"
                >
                  Déconnexion
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 animate-fade-in">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden sticky bottom-0 bg-ink border-t-3 border-ink flex" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-capgemini-vibrant' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">⊞</span>
          Accueil
        </NavLink>
        <NavLink
          to="/sites"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-capgemini-vibrant' : 'text-chalk/60'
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
              isActive ? 'text-capgemini-vibrant' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">＋</span>
          Nouveau
        </NavLink>
        <NavLink
          to="/compare"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 transition-colors ${
              isActive ? 'text-capgemini-vibrant' : 'text-chalk/60'
            }`
          }
        >
          <span className="text-lg leading-none">⇄</span>
          Comp.
        </NavLink>
        <button
          onClick={logout}
          className="flex-1 flex flex-col items-center py-3 text-xs font-display font-bold gap-0.5 text-chalk/60 hover:text-capgemini-blue transition-colors"
        >
          <span className="text-lg leading-none">⏻</span>
          Quitter
        </button>
      </nav>
    </div>
  );
}
