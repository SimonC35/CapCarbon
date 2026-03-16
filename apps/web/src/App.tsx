import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CreateSitePage } from './pages/CreateSitePage';
import { SiteListPage } from './pages/SiteListPage';
import { SiteDetailPage } from './pages/SiteDetailPage';

export function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider must be inside BrowserRouter to use useNavigate */}
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected — all authenticated routes share the AppShell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/sites" element={<SiteListPage />} />
              <Route path="/sites/new" element={<CreateSitePage />} />
              <Route path="/sites/:id" element={<SiteDetailPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
