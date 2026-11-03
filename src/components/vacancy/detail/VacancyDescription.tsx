import type { Vacancy } from '../../../types/vacancy';
import { formatHours, formatLocation, formatSalary } from '../../../lib/format';
import { JOB_TYPE_LABELS } from '../../../lib/labels';
import { DetailSection } from './DetailSection';
import styles from './VacancyDescription.module.css';

/**
 * "Volledige vacaturetekst": de tekst van de werkgever, gevolgd door het vaste
 * blok met gestructureerde gegevens dat Indeed onder vacatures toont.
 */
export function VacancyDescription({ vacancy }: { vacancy: Vacancy }) {
  const [minHours, maxHours] = vacancy.hours;
  return (
    <DetailSection title="Volledige vacaturetekst">
      <div className={styles.text}>
        <p className={styles.strong}>{vacancy.title}</p>
        <p>
          {minHours === maxHours ? minHours : `${minHours}-${maxHours}`} uur {vacancy.city ?? 'op afstand'}
        </p>
        <p>{vacancy.intro}</p>

        <h4>Wat ga je doen?</h4>
        <ul>
          {vacancy.tasks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <h4>Wat vragen wij?</h4>
        <ul>
          {vacancy.profile.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>

        <h4>Wat bieden wij?</h4>
        <ul>
          {vacancy.offer.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>

        <p>Soort dienstverband: {vacancy.jobTypes.map((t) => JOB_TYPE_LABELS[t]).join(', ')}</p>
        {vacancy.salary && <p>Salaris: {formatSalary(vacancy.salary)}</p>}
        <p>Verwacht aantal uur: {formatHours(vacancy.hours)}</p>

        {vacancy.benefits.length > 0 && (
          <>
            <p>Arbeidsvoorwaarden:</p>
            <ul>
              {vacancy.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </>
        )}

        {vacancy.schedule.length > 0 && (
          <>
            <p>Rooster:</p>
            <ul>
              {vacancy.schedule.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        )}

        {vacancy.education && (
          <>
            <p>Opleiding:</p>
            <ul>
              <li>{vacancy.education}</li>
            </ul>
          </>
        )}

        {vacancy.experience && (
          <>
            <p>Ervaring:</p>
            <ul>
              <li>{vacancy.experience}</li>
            </ul>
          </>
        )}

        <p>Werklocatie: {formatLocation(vacancy)}</p>
      </div>
    </DetailSection>
  );
}
