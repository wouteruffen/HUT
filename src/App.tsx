import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { VersionChoiceButton } from './components/common/VersionChoiceButton';
import { SavedJobsProvider } from './context/SavedJobsContext';
import { ToastProvider } from './context/ToastContext';
import { ROUTES } from './lib/searchState';
import { VERSION_CHOICE_PATH } from './lib/versions';
import { HomePage } from './pages/HomePage';
import { SignInPage } from './pages/SignInPage';
import { LandingPage } from './pages/LandingPage';
import { LauncherPage } from './pages/LauncherPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SearchPage } from './pages/SearchPage';
import { VacancyPage } from './pages/VacancyPage';
import { RedesignRoot } from './redesign/components/RedesignLayout';
import { DirectionPage } from './redesign/pages/DirectionPage';
import { CompanyReviewsPage } from './redesign/pages/CompanyReviewsPage';
import { CatalogPage } from './redesign/pages/CatalogPage';
import { ExplorePage } from './redesign/pages/ExplorePage';
import { RolePage } from './redesign/pages/RolePage';
import { SalaryCheckPage } from './redesign/pages/SalaryCheckPage';
import { RedesignHome } from './redesign/pages/RedesignHome';
import { RedesignNotFound } from './redesign/pages/RedesignNotFound';
import { RedesignSearchPage } from './redesign/pages/RedesignSearchPage';
import { RedesignVacancyPage } from './redesign/pages/RedesignVacancyPage';

/**
 * Eén app, twee versies naast elkaar:
 * - `/`: versiekeuze (altijd eerst, er wordt niets onthouden). `/vergelijk` verwijst hierheen.
 * - Origineel (baseline): `/origineel`, `/voor-jou`, `/inloggen`, `/jobs`, `/viewjob` – ongewijzigd.
 * - Redesign: alles onder `/redesign` (eigen componenten, eigen URL-status).
 * Beide versies tonen de knop "Terug naar versiekeuze".
 */
export function App() {
  return (
    // Keuzes staan in de URL: verwerk ze direct, zodat een aangevinkt vakje niet even terugspringt.
    <BrowserRouter useTransitions={false}>
      <ToastProvider>
        <Routes>
          <Route path={VERSION_CHOICE_PATH} element={<LauncherPage />} />
          <Route path="/vergelijk" element={<Navigate to={VERSION_CHOICE_PATH} replace />} />

          <Route element={<VersionRoot />}>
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
              <Route path="ontdek/functie" element={<RolePage />} />
              <Route path="vakgebieden" element={<CatalogPage />} />
              <Route path="vacatures" element={<RedesignSearchPage />} />
              <Route path="vacature" element={<RedesignVacancyPage />} />
              <Route path="bedrijfsreviews" element={<CompanyReviewsPage />} />
              <Route path="salarischeck" element={<SalaryCheckPage />} />
              <Route path="*" element={<RedesignNotFound />} />
            </Route>

            <Route path={ROUTES.signIn} element={<SignInPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

/** Alle pagina's van beide versies: de pagina zelf plus de knop terug naar de versiekeuze. */
function VersionRoot() {
  return (
    <>
      <Outlet />
      <VersionChoiceButton />
    </>
  );
}

function BaselineRoot() {
  return (
    <SavedJobsProvider>
      <Outlet />
    </SavedJobsProvider>
  );
}
