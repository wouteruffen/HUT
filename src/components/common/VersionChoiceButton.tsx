import { Link } from 'react-router-dom';
import { VERSION_CHOICE_PATH } from '../../lib/versions';
import { Icon } from './Icon';
import styles from './VersionChoiceButton.module.css';

/**
 * Zwevende knop rechtsonder in beide versies (linksonder staan de meldingen).
 * Een gewone link: de versiekeuze komt als nieuwe stap in de geschiedenis, dus
 * met de terugknop van de browser kom je weer op de pagina waar je was.
 */
export function VersionChoiceButton() {
  return (
    <Link to={VERSION_CHOICE_PATH} className={styles.button}>
      <Icon name="arrowBack" size={18} />
      Terug naar versiekeuze
    </Link>
  );
}
