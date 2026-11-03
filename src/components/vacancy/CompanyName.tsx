import { Icon } from '../common/Icon';
import styles from './CompanyName.module.css';

interface CompanyNameProps {
  name: string;
  rating?: number;
  /** In het detailpaneel is de bedrijfsnaam een (niet-werkende) link, zoals bij Indeed. */
  asLink?: boolean;
  onClick?: () => void;
}

const ratingFormat = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function CompanyName({ name, rating, asLink = false, onClick }: CompanyNameProps) {
  return (
    <span className={styles.company}>
      {asLink ? (
        <button type="button" className={styles.link} onClick={onClick}>
          {name}
        </button>
      ) : (
        <span>{name}</span>
      )}
      {rating !== undefined && (
        <span className={styles.rating} aria-label={`Beoordeling ${ratingFormat.format(rating)} van 5`}>
          {ratingFormat.format(rating)}
          <Icon name="star" size={14} />
        </span>
      )}
    </span>
  );
}
