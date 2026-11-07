import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { SavedJobsProvider } from './context/SavedJobsContext';
import { ToastProvider } from './context/ToastContext';
import { ROUTES } from './lib/searchState';
import { HomePage } from './pages/HomePage';
import { SignInPage } from './pages/SignInPage';
import { LandingPage } from './pages/LandingPage';
import { LauncherPage } from './pages/LauncherPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SearchPage } from './pages/SearchPage';
import { VacancyPage } from './pages/VacancyPage';
import { RedesignRoot } from './redesign/components/RedesignLayout';
import { DirectionPage } from './redesign/pages/DirectionPage';
import { ExplorePage } from './redesign/pages/ExplorePage';
import { RedesignHome } from './redesign/pages/RedesignHome';
import { RedesignNotFound } from './redesign/pages/RedesignNotFound';
import { RedesignSearchPage } from './redesign/pages/RedesignSearchPage';
import { RedesignVacancyPage } from './redesign/pages/RedesignVacancyPage';

/**
 * Eén app, twee versies naast elkaar:
 * - Origineel (baseline): `/`, `/jobs`, `/viewjob` – ongewijzigd.
 * - Redesign: alles onder `/redesign` (eigen componenten, eigen URL-status).
 * - `/vergelijk`: startpagina voor de onderzoeksleider met links naar beide versies.
 */
export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<BaselineRoot />}>
            <Route path={ROUTES.home} element={<LandingPage />} />
            <Route path={ROUTES.feed} element={<HomePage />} />
            <Route path={ROUTES.results} element={<SearchPage />} />
            <Route path={ROUTES.vacancy} element={<VacancyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/redesign" element={<RedesignRoot />}>
            <Route index element={<RedesignHome />} />
            <Route path="ontdek" element={<ExplorePage />} />
            <Route path="ontdek/richting" element={<DirectionPage />} />
            <Route path="vacatures" element={<RedesignSearchPage />} />
            <Route path="vacature" element={<RedesignVacancyPage />} />
            <Route path="*" element={<RedesignNotFound />} />
          </Route>

          <Route path={ROUTES.signIn} element={<SignInPage />} />
          <Route path="/vergelijk" element={<LauncherPage />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

function BaselineRoot() {
  return (
    <SavedJobsProvider>
      <Outlet />
    </SavedJobsProvider>
  );
}
