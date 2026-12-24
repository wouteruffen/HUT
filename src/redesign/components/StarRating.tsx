import { Icon } from '../../components/common/Icon';
import styles from './StarRating.module.css';

/** De ster beslaat x = 2…22 van het 24-vak; vul tot het juiste punt van de ster zelf. */
const fillWidth = (fill: number) => (fill <= 0 ? 0 : fill >= 1 ? 100 : ((2 + 20 * fill) / 24) * 100);

/** Vijf sterren, naar rato gevuld (zoals Indeed een gemiddelde van bijv. 3,7 toont). */
export function StarRating({ rating, size = 22 }: { rating: number; size?: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`${rating.toLocaleString('nl-NL')} van 5 sterren`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={styles.star} style={{ width: size, height: size }}>
          <Icon name="starOutline" size={size} />
          <span className={styles.fill} style={{ width: `${fillWidth(rating - i)}%` }}>
            <Icon name="star" size={size} />
          </span>
        </span>
      ))}
    </span>
  );
}
