import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SavedJobsProvider } from '../../context/SavedJobsContext';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { Icon, type IconName } from '../../components/common/Icon';
import { Logo } from '../../components/layout/Logo';
import { Footer } from '../../components/layout/Footer';
import baseHeader from '../../components/layout/Header.module.css';
import pageStyles from '../../components/layout/PageLayout.module.css';
import { R_ROUTES } from '../lib/state';
import styles from './RedesignLayout.module.css';

/** Alle redesignroutes delen deze provider; opgeslagen vacatures staan los van het origineel. */
export function RedesignRoot() {
  return (
    <SavedJobsProvider storageKey="hut-prototype:redesign:saved-jobs">
      <Outlet />
    </SavedJobsProvider>
  );
}

const NAV_ITEMS: { label: string; to?: string; activeOn?: string[] }[] = [
  { label: 'Vacatures zoeken', to: R_ROUTES.home, activeOn: [R_ROUTES.home, R_ROUTES.results, R_ROUTES.vacancy] },
  { label: 'Ontdek wat bij je past', to: R_ROUTES.explore, activeOn: [R_ROUTES.explore, R_ROUTES.direction] },
  { label: 'Bedrijfsreviews' },
  { label: 'Salarischeck' },
];

const ACCOUNT_ITEMS: { icon: IconName; label: string }[] = [
  { icon: 'bookmarkSolid', label: 'Mijn vacatures' },
  { icon: 'chat', label: 'Berichten' },
  { icon: 'bell', label: 'Meldingen' },
  { icon: 'person', label: 'Profiel' },
];

function RedesignHeader() {
  const { pathname } = useLocation();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <header className={`${baseHeader.header} ${styles.header}`}>
      <div className={`${baseHeader.inner} ${styles.inner}`}>
        <Link to="/vergelijk" className={baseHeader.logoLink} aria-label="Indeed – naar de versiekeuze (origineel of redesign)">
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
          <ul className={baseHeader.account}>
            {ACCOUNT_ITEMS.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  className={baseHeader.iconButton}
                  aria-label={item.label}
                  title={item.label}
                  onClick={notAvailable}
                >
                  <Icon name={item.icon} size={24} />
                </button>
              </li>
            ))}
          </ul>
          <span className={baseHeader.divider} aria-hidden="true" />
          <button type="button" className={baseHeader.employers} onClick={notAvailable}>
            Werkgevers / Plaats vacature
          </button>
        </div>
      </div>
    </header>
  );
}

export function RedesignLayout({ children, decorated = false }: { children: ReactNode; decorated?: boolean }) {
  return (
    <div className={pageStyles.page}>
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
