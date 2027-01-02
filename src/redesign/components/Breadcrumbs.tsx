import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbsProps {
  /** Eerdere pagina's, van ver naar dichtbij. */
  trail: { to: string; label: string }[];
  current: string;
}

/** Kruimelpad: laat zien waar je bent en brengt je terug, met behoud van je keuzes. */
export function Breadcrumbs({ trail, current }: BreadcrumbsProps) {
  return (
    <nav aria-label="Kruimelpad" className={styles.nav}>
      <ol className={styles.list}>
        {trail.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className={styles.link}>
              {t.label}
            </Link>
            <Icon name="chevronRight" size={18} className={styles.separator} />
          </li>
        ))}
        <li className={styles.current} aria-current="page">
          {current}
        </li>
      </ol>
    </nav>
  );
}
