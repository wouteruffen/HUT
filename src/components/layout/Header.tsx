import { Link, useLocation } from 'react-router-dom';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { ROUTES } from '../../lib/searchState';
import styles from './Header.module.css';

interface NavItem {
  label: string;
  /** Route binnen het prototype; zonder route toont het item een melding. */
  to?: string;
  activeOn?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: ROUTES.home, activeOn: [ROUTES.home, ROUTES.results, ROUTES.vacancy] },
  { label: 'Bedrijfsreviews' },
  { label: 'Salarissen zoeken' },
];

export function Header() {
  const { pathname } = useLocation();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={ROUTES.home} className={styles.logo} aria-label="Indeed – naar de startpagina">
          indeed
        </Link>

        <nav aria-label="Hoofdmenu" className={styles.nav}>
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => {
              const active = item.activeOn?.includes(pathname) ?? false;
              const className = `${styles.navItem} ${active ? styles.navItemActive : ''}`;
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

        <div className={styles.actions}>
          <button type="button" className={styles.signIn} onClick={notAvailable}>
            Inloggen
          </button>
          <span className={styles.divider} aria-hidden="true" />
          <button type="button" className={styles.employers} onClick={notAvailable}>
            Werkgevers / Vacature plaatsen
          </button>
        </div>
      </div>
    </header>
  );
}
