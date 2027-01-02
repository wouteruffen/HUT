import { useLayoutEffect, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { SavedJobsProvider } from '../../context/SavedJobsContext';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { Logo } from '../../components/layout/Logo';
import { Footer } from '../../components/layout/Footer';
import baseHeader from '../../components/layout/Header.module.css';
import pageStyles from '../../components/layout/PageLayout.module.css';
import { VERSION_CHOICE_PATH } from '../../lib/versions';
import { R_ROUTES } from '../lib/state';
import styles from './RedesignLayout.module.css';

/** Alle redesignroutes delen deze provider; opgeslagen vacatures staan los van het origineel. */
export function RedesignRoot() {
  useNewPage();
  return (
    <SavedJobsProvider storageKey="hut-prototype:redesign:saved-jobs">
      <Outlet />
    </SavedJobsProvider>
  );
}

/**
 * Een nieuwe pagina begint bovenaan, met de focus op de inhoud: met Tab ga je daarna langs de nieuwe
 * pagina in plaats van verder vanaf de oude link. Bij de terugknop herstelt de browser zelf de plek, en
 * de resultatenpagina scrolt zelf naar de laatst bekeken vacature.
 */
function useNewPage() {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const page = `${pathname}?${new URLSearchParams(search).get('id') ?? ''}`;
  useLayoutEffect(() => {
    if (navigationType === 'POP') return;
    document.getElementById('hoofdinhoud')?.focus({ preventScroll: true });
    if (pathname !== R_ROUTES.results) window.scrollTo({ top: 0 });
  }, [page]);
}

const NAV_ITEMS: { label: string; to?: string; activeOn?: string[] }[] = [
  { label: 'Vacatures zoeken', to: R_ROUTES.home, activeOn: [R_ROUTES.home, R_ROUTES.results, R_ROUTES.vacancy] },
  { label: 'Ontdek wat bij je past', to: R_ROUTES.explore, activeOn: [R_ROUTES.explore, R_ROUTES.direction, R_ROUTES.role, R_ROUTES.catalog] },
  { label: 'Bedrijfsreviews', to: R_ROUTES.companies, activeOn: [R_ROUTES.companies] },
  { label: 'Salarischeck', to: R_ROUTES.salaries, activeOn: [R_ROUTES.salaries] },
];

function RedesignHeader() {
  const { pathname } = useLocation();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <header className={`${baseHeader.header} ${styles.header}`}>
      <div className={`${baseHeader.inner} ${styles.inner}`}>
        <Link to={VERSION_CHOICE_PATH} className={baseHeader.logoLink} aria-label="Indeed – naar de versiekeuze (origineel of redesign)">
          <Logo />
        </Link>
        <nav aria-label="Hoofdmenu" className={styles.nav}>
          <ul className={baseHeader.navList}>
            {NAV_ITEMS.map((item) => {
              const active = item.activeOn?.includes(pathname) ?? false;
              const className = `${baseHeader.navItem} ${styles.navItem} ${active ? baseHeader.navItemActive : ''} ${item.to ? '' : styles.secondary}`;
              return (
                <li key={item.label}>
                  {item.to ? (
                    <Link to={item.to} className={className} aria-current={active ? 'page' : undefined}>
                      {item.label}
                    </Link>
                  ) : (
                    <button type="button" className={className} onClick={notAvailable}>
                      {item.label}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={baseHeader.actions}>
          <button type="button" className={baseHeader.signIn} onClick={notAvailable}>
            Inloggen
          </button>
          <span className={baseHeader.divider} aria-hidden="true" />
          <button type="button" className={baseHeader.employers} onClick={notAvailable}>
            <span className={baseHeader.lang}>NL</span> Land en taal
          </button>
          <span className={baseHeader.divider} aria-hidden="true" />
          <button type="button" className={baseHeader.employers} onClick={notAvailable}>
            Werkgevers / Plaats vacature
          </button>
        </div>
      </div>
    </header>
  );
}

interface RedesignLayoutProps {
  children: ReactNode;
  decorated?: boolean;
  /** Witte pagina in plaats van de lichtgrijze achtergrond (zoals Bedrijfsreviews en Salarischeck op Indeed). */
  white?: boolean;
}

export function RedesignLayout({ children, decorated = false, white = false }: RedesignLayoutProps) {
  return (
    <div className={`${pageStyles.page} ${white ? styles.white : ''}`}>
      {decorated && <div className={pageStyles.circle} aria-hidden="true" />}
      <a href="#hoofdinhoud" className={styles.skip}>
        Direct naar de inhoud
      </a>
      <RedesignHeader />
      <main className={pageStyles.main} id="hoofdinhoud" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
