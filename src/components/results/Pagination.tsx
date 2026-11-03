import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pageCount: number;
  getHref: (page: number) => string;
  /** Maximaal aantal paginanummers dat tegelijk zichtbaar is. */
  windowSize?: number;
}

export function Pagination({ page, pageCount, getHref, windowSize = 5 }: PaginationProps) {
  if (pageCount <= 1) return null;

  const start = Math.max(1, Math.min(page - Math.floor(windowSize / 2), pageCount - windowSize + 1));
  const end = Math.min(pageCount, start + windowSize - 1);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav className={styles.pagination} aria-label="Paginering">
      <ul className={styles.list}>
        {page > 1 && (
          <li>
            <Link to={getHref(page - 1)} className={styles.arrow} aria-label="Vorige pagina">
              <Icon name="chevronLeft" size={24} />
            </Link>
          </li>
        )}
        {pages.map((p) => (
          <li key={p}>
            {p === page ? (
              <span className={`${styles.page} ${styles.current}`} aria-current="page">
                {p}
              </span>
            ) : (
              <Link to={getHref(p)} className={styles.page} aria-label={`Pagina ${p}`}>
                {p}
              </Link>
            )}
          </li>
        ))}
        {page < pageCount && (
          <li>
            <Link to={getHref(page + 1)} className={styles.arrow} aria-label="Volgende pagina">
              <Icon name="chevronRight" size={24} />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
