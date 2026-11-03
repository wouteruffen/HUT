import type { Insight, InsightKind } from '../../lib/vacancy';
import { Icon, type IconName } from '../common/Icon';
import styles from './InsightBox.module.css';

const ICONS: Record<InsightKind, IconName> = {
  response: 'bolt',
  early: 'clockFilled',
  hires: 'people',
};

/** Grijs blok met inzichten over de werkgever ("Reageert vaak binnen 1 dag"). */
export function InsightBox({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null;
  return (
    <ul className={styles.box}>
      {insights.map((insight) => (
        <li key={insight.kind}>
          <Icon name={ICONS[insight.kind]} size={16} />
          {insight.text}
        </li>
      ))}
    </ul>
  );
}
