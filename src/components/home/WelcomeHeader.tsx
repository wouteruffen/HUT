import { formatMonthlyShort } from '../../lib/format';
import { Icon } from '../common/Icon';
import styles from './WelcomeHeader.module.css';

interface WelcomeHeaderProps {
  firstName: string;
  minimumMonthlyPay: number;
  onPayClick: () => void;
  onAddTravelTime: () => void;
}

/** "Welkom, Wouter" met de voorkeurchips van de ingelogde gebruiker. */
export function WelcomeHeader({ firstName, minimumMonthlyPay, onPayClick, onAddTravelTime }: WelcomeHeaderProps) {
  return (
    <div className={styles.welcome}>
      <h1 className={styles.title}>Welkom, {firstName}</h1>
      <ul className={styles.chips}>
        <li>
          <button type="button" className={styles.chip} onClick={onPayClick} aria-label={`Gewenst salaris: ${formatMonthlyShort(minimumMonthlyPay)}`}>
            <Icon name="payments" size={18} />
            {formatMonthlyShort(minimumMonthlyPay)}
          </button>
        </li>
        <li>
          <button type="button" className={`${styles.chip} ${styles.chipAction}`} onClick={onAddTravelTime}>
            <Icon name="car" size={18} />
            Reistijd toevoegen
          </button>
        </li>
      </ul>
    </div>
  );
}
