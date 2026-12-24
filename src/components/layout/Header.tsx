import { Link, useLocation } from 'react-router-dom';
import { NOT_AVAILABLE_MESSAGE, useToast } from '../../context/ToastContext';
import { ROUTES } from '../../lib/searchState';
import { VERSION_CHOICE_PATH } from '../../lib/versions';
import { Icon, type IconName } from '../common/Icon';
import { Logo } from './Logo';
import styles from './Header.module.css';

interface NavItem {
  label: string;
  /** Route binnen het prototype; zonder route toont het item een melding. */
  to?: string;
  activeOn?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Startpagina', to: ROUTES.home, activeOn: [ROUTES.home, ROUTES.feed, ROUTES.results, ROUTES.vacancy] },
  { label: 'Bedrijfsreviews' },
  { label: 'Salarischeck' },
];

/** Accountmenu van de ingelogde (demo)gebruiker. */
const ACCOUNT_ITEMS: { icon: IconName; label: string }[] = [
  { icon: 'bookmarkSolid', label: 'Mijn vacatures' },
  { icon: 'chat', label: 'Berichten' },
  { icon: 'bell', label: 'Meldingen' },
  { icon: 'person', label: 'Profiel' },
];

interface HeaderProps {
  /** Uitgelogde weergave (startpagina): "Inloggen" en "Land en taal" in plaats van accounticonen. */
  signedOut?: boolean;
}

export function Header({ signedOut = false }: HeaderProps) {
  const { pathname } = useLocation();
  const { showToast } = useToast();
  const notAvailable = () => showToast(NOT_AVAILABLE_MESSAGE);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={VERSION_CHOICE_PATH} className={styles.logoLink} aria-label="Indeed – naar de versiekeuze (origineel of redesign)">
          <Logo />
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
          {signedOut ? (
            <>
              <Link to={ROUTES.signIn} className={styles.signIn}>
                Inloggen
              </Link>
              <span className={styles.divider} aria-hidden="true" />
              <button type="button" className={styles.employers} onClick={notAvailable}>
                <span className={styles.lang}>NL</span> Land en taal
              </button>
            </>
          ) : (
          <ul className={styles.account}>
            {ACCOUNT_ITEMS.map((item) => (
              <li key={item.label}>
                <button type="button" className={styles.iconButton} aria-label={item.label} title={item.label} onClick={notAvailable}>
                  <Icon name={item.icon} size={24} />
                </button>
              </li>
            ))}
          </ul>
          )}
          <span className={styles.divider} aria-hidden="true" />
          <button type="button" className={styles.employers} onClick={notAvailable}>
            Werkgevers / Plaats vacature
          </button>
        </div>
      </div>
    </header>
  );
}
