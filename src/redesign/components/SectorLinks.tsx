import { Link } from 'react-router-dom';
import { formatCount } from '../../lib/format';
import type { SectorId } from '../data/fieldTypes';
import type { SectorCount } from '../lib/catalog';
import styles from './SectorLinks.module.css';

interface SectorLinksProps {
  sectors: SectorCount[];
  href: (id: SectorId) => string;
  /** Of de aantallen al rekening houden met praktische voorkeuren. */
  filtered: boolean;
}

/** Sectoren waarin dit werk voorkomt. Met vacatures: een link; zonder: gewone tekst, zodat niemand vastloopt. */
export function SectorLinks({ sectors, href, filtered }: SectorLinksProps) {
  return (
    <ul className={styles.list}>
      {sectors.map(({ sector, count }) => (
        <li key={sector.id} className={styles.item}>
          <div>
            <span className={styles.name}>{sector.name}</span>
            <span className={styles.example}>Bijvoorbeeld {sector.example}</span>
          </div>
          {count > 0 ? (
            <Link to={href(sector.id)} className={styles.link}>
              {formatCount(count, 'vacature', 'vacatures')}
              <span className="visually-hidden"> in {sector.name}</span>
            </Link>
          ) : (
            <span className={styles.none}>{filtered ? 'Niets met je voorkeuren' : 'Nu geen vacatures'}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
