import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SavedJobsProvider } from './context/SavedJobsContext';
import { ToastProvider } from './context/ToastContext';
import { ROUTES } from './lib/searchState';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SearchPage } from './pages/SearchPage';
import { VacancyPage } from './pages/VacancyPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SavedJobsProvider>
          <Routes>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.results} element={<SearchPage />} />
            <Route path={ROUTES.vacancy} element={<VacancyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </SavedJobsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
