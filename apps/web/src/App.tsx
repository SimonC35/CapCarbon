import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CreateSitePage } from './pages/CreateSitePage.tsx';
import { SiteListPage } from './pages/SiteListPage.tsx';
import { SiteDetailPage } from './pages/SiteDetailPage.tsx';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/sites" element={<SiteListPage />} />
          <Route path="/sites/new" element={<CreateSitePage />} />
          <Route path="/sites/:id" element={<SiteDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
