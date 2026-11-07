import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { VACANCIES } from '../../data/vacancies';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatCount } from '../../lib/format';
import {
  ACTIVITIES,
  ACTIVITY_SHORT,
  EDUCATION_LEVELS,
  EDUCATION_SHORT,
  INTERESTS,
  INTEREST_SHORT,
  type Choice,
} from '../data/explore';
import { getDirection, type DirectionId } from '../data/directions';
import { RedesignLayout } from '../components/RedesignLayout';
import { DirectionCard } from '../components/DirectionCard';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { suggestDirections } from '../lib/suggest';
import {
  R_ROUTES,
  directionResultsUrl,
  directionUrl,
  hasPrefs,
  parseExploreState,
  serializeExploreState,
  type ExplorePrefs,
  type ExploreState,
  type ExploreStep,
} from '../lib/state';
import styles from './explore.module.css';

const QUESTION_COUNT = 3;

/**
 * "Ontdek wat bij je past" (R01–R03). Drie optionele vragen, daarna richtingen met uitleg.
 * De status staat in de URL: de terugknop gaat een stap terug en voorkeuren blijven bewaard.
 */
export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const explore = useMemo(() => parseExploreState(params), [params]);
  const { step, prefs } = explore;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useDocumentTitle(step === 4 ? 'Richtingen voor jou' : 'Ontdek wat bij je past', REDESIGN_TITLE_SUFFIX);

  const update = (next: Partial<ExploreState>, replace = false) =>
    setParams(serializeExploreState({ ...explore, ...next }), { replace });

  // Bij een nieuwe stap: focus op de kop, zodat toetsenbord- en schermlezergebruikers meteen weten waar ze zijn.
  // (Vergelijken met de vorige stap i.p.v. een "eerste render"-vlag: werkt ook met StrictMode.)
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus();
      window.scrollTo({ top: 0 });
    }
    previousStep.current = step;
  }, [step]);

  const goTo = (s: ExploreStep) => update({ step: s });
  const setPrefs = (p: Partial<ExplorePrefs>) => update({ prefs: { ...prefs, ...p } }, true);

  return (
    <RedesignLayout decorated>
      <div className={styles.page}>
        {step < 4 ? (
          <Questions
            step={step as 1 | 2 | 3}
            prefs={prefs}
            headingRef={headingRef}
            onPrefs={setPrefs}
            onStep={goTo}
            onSkipQuestion={(clear) => update({ step: (step + 1) as ExploreStep, prefs: { ...prefs, ...clear } })}
          />
        ) : (
          <Suggestions explore={explore} headingRef={headingRef} onUpdate={update} />
        )}
      </div>
    </RedesignLayout>
  );
}

/* ---------- Stap 1–3: vragen ---------- */

interface QuestionsProps {
  step: 1 | 2 | 3;
  prefs: ExplorePrefs;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onPrefs: (p: Partial<ExplorePrefs>) => void;
  onStep: (s: ExploreStep) => void;
  onSkipQuestion: (clear: Partial<ExplorePrefs>) => void;
}

function Questions({ step, prefs, headingRef, onPrefs, onStep, onSkipQuestion }: QuestionsProps) {
  const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const question =
    step === 1
      ? {
          title: 'Wat doe je graag?',
          help: 'Kies zoveel als je wilt. Je hoeft nog geen functie te weten.',
          clear: { activities: [] },
          body: (
            <CheckboxGrid
              name="doe"
              choices={ACTIVITIES}
              selected={prefs.activities}
              onToggle={(id) => onPrefs({ activities: toggle(prefs.activities, id) })}
            />
          ),
        }
      : step === 2
        ? {
            title: 'Welke onderwerpen spreken je aan?',
            help: 'Kies zoveel als je wilt, of sla deze vraag over.',
            clear: { interests: [] },
            body: (
              <CheckboxGrid
                name="interesse"
                choices={INTERESTS}
                selected={prefs.interests}
                onToggle={(id) => onPrefs({ interests: toggle(prefs.interests, id) })}
              />
            ),
          }
        : {
            title: 'Wat is je hoogste opleiding?',
            help: 'Afgerond of bijna klaar. We gebruiken dit alleen om te laten zien welke vacatures haalbaar zijn.',
            clear: { education: undefined },
            body: (
              <div className={styles.grid}>
                {EDUCATION_LEVELS.map((e) => (
                  <label key={e.id} className={`${styles.option} ${prefs.education === e.id ? styles.optionChecked : ''}`}>
                    <input
                      type="radio"
                      name="opleiding"
                      checked={prefs.education === e.id}
                      onChange={() => onPrefs({ education: e.id })}
                    />
                    <span>
                      <span className={styles.optionLabel}>{e.label}</span>
                      <span className={styles.optionExample}>{e.example}</span>
                    </span>
                  </label>
                ))}
                <label className={`${styles.option} ${prefs.education === undefined ? styles.optionChecked : ''}`}>
                  <input
                    type="radio"
                    name="opleiding"
                    checked={prefs.education === undefined}
                    onChange={() => onPrefs({ education: undefined })}
                  />
                  <span>
                    <span className={styles.optionLabel}>Weet ik nog niet / zeg ik liever niet</span>
                    <span className={styles.optionExample}>Je ziet dan alle vacatures zonder opleidingsvergelijking</span>
                  </span>
                </label>
              </div>
            ),
          };

  const answered =
    step === 1 ? prefs.activities.length > 0 : step === 2 ? prefs.interests.length > 0 : prefs.education !== undefined;

  return (
    <div className={styles.questionWrap}>
      <p className={styles.eyebrow}>Ontdek wat bij je past</p>
      <div className={styles.progress} aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} className={`${styles.progressStep} ${n <= step ? styles.progressDone : ''}`} />
        ))}
      </div>
      <form
        className={styles.question}
        onSubmit={(e) => {
          e.preventDefault();
          onStep((step + 1) as ExploreStep);
        }}
      >
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>
            <span className={styles.stepCount}>
              Vraag {step} van {QUESTION_COUNT} · optioneel
            </span>
            <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
              {question.title}
            </h1>
          </legend>
          <p className={styles.help}>{question.help}</p>
          {question.body}
        </fieldset>

        <div className={styles.nav}>
          {step > 1 ? (
            <button type="button" className={styles.back} onClick={() => onStep((step - 1) as ExploreStep)}>
              Vorige
            </button>
          ) : (
            <Link to={R_ROUTES.home} className={styles.back}>
              Terug naar vacatures zoeken
            </Link>
          )}
          <div className={styles.navRight}>
            {step < 3 && (
              <button type="button" className={styles.skip} onClick={() => onSkipQuestion(question.clear)}>
                Weet ik nog niet
              </button>
            )}
            <button type="submit" className={styles.next}>
              {step === 3 ? 'Bekijk richtingen' : answered ? 'Volgende' : 'Volgende zonder keuze'}
            </button>
          </div>
        </div>
        <p className={styles.skipAll}>
          <button type="button" className={styles.linkButton} onClick={() => onStep(4)}>
            Sla de vragen over en bekijk voorbeelden
          </button>
        </p>
      </form>
    </div>
  );
}

function CheckboxGrid<T extends string>({
  name,
  choices,
  selected,
  onToggle,
}: {
  name: string;
  choices: Choice<T>[];
  selected: T[];
  onToggle: (id: T) => void;
}) {
  return (
    <div className={styles.grid}>
      {choices.map((c) => {
        const checked = selected.includes(c.id);
        return (
          <label key={c.id} className={`${styles.option} ${checked ? styles.optionChecked : ''}`}>
            <input type="checkbox" name={name} value={c.id} checked={checked} onChange={() => onToggle(c.id)} />
            <span>
              <span className={styles.optionLabel}>{c.label}</span>
              <span className={styles.optionExample}>{c.example}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/* ---------- Stap 4: suggesties ---------- */

interface SuggestionsProps {
  explore: ExploreState;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onUpdate: (next: Partial<ExploreState>, replace?: boolean) => void;
}

function Suggestions({ explore, headingRef, onUpdate }: SuggestionsProps) {
  const { prefs, rejected, showAll } = explore;
  const result = useMemo(() => suggestDirections(prefs, VACANCIES, rejected), [prefs, rejected]);
  const lastRejected = getDirection(rejected[rejected.length - 1]);
  const alternatives = lastRejected?.related.filter((r) => !rejected.includes(r.id)) ?? [];
  const alternativesRef = useRef<HTMLDivElement>(null);

  const reject = (id: DirectionId) => {
    onUpdate({ rejected: [...rejected, id] }, true);
    requestAnimationFrame(() => alternativesRef.current?.focus());
  };
  const undo = () => onUpdate({ rejected: rejected.slice(0, -1) }, true);

  const basis = [
    prefs.activities.length > 0 && `je doet graag ${prefs.activities.map((a) => ACTIVITY_SHORT[a]).join(', ')}`,
    prefs.interests.length > 0 && `onderwerpen: ${prefs.interests.map((i) => INTEREST_SHORT[i]).join(', ')}`,
    prefs.education && `opleiding: ${EDUCATION_SHORT[prefs.education]}`,
  ].filter((x): x is string => Boolean(x));

  return (
    <div className={styles.suggestions}>
      <p className={styles.eyebrow}>Ontdek wat bij je past</p>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        {result.mode === 'varied' ? 'Verken uiteenlopende richtingen' : 'Richtingen die bij je kunnen passen'}
      </h1>

      <div className={styles.basis}>
        {result.mode === 'varied' ? (
          <p>
            Je hebt nog geen voorkeuren gekozen. Daarom zie je voorbeelden uit heel verschillende werkvelden. Bekijk er
            een paar om te ontdekken wat je aanspreekt.
          </p>
        ) : (
          <p>
            <strong>Op basis van je antwoorden:</strong> {basis.join(' · ')}.
          </p>
        )}
        <p className={styles.disclaimer}>
          Dit zijn mogelijkheden om te verkennen, geen loopbaanadvies. Jij bepaalt wat je verder bekijkt.
        </p>
        <button type="button" className={styles.adjust} onClick={() => onUpdate({ step: 1 })}>
          {hasPrefs(prefs) ? 'Pas je voorkeuren aan' : 'Beantwoord de vragen'}
        </button>
      </div>

      {lastRejected && (
        <div className={styles.rejected} ref={alternativesRef} tabIndex={-1} role="status">
          <p>
            Je hebt ‘{lastRejected.name}’ verborgen.{' '}
            <button type="button" className={styles.linkButton} onClick={undo}>
              Ongedaan maken
            </button>
          </p>
          {alternatives.length > 0 && (
            <>
              <h2 className={styles.altTitle}>Wat dan wel? Verwante richtingen en hoe ze verschillen</h2>
              <ul className={styles.altList}>
                {alternatives.map((r) => {
                  const d = getDirection(r.id)!;
                  return (
                    <li key={r.id}>
                      <div>
                        <Link to={directionUrl(r.id, prefs)} className={styles.altName}>
                          {d.name}
                        </Link>
                        <span className={styles.altDiff}>Verschil met {lastRejected.name.toLowerCase()}: {r.difference}</span>
                      </div>
                      <Link to={directionResultsUrl(r.id, prefs)} className={styles.altVacancies}>
                        Bekijk vacatures
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      <div className={styles.cards}>
        {result.suggestions.map((s) => (
          <DirectionCard key={s.direction.id} suggestion={s} prefs={prefs} onReject={() => reject(s.direction.id)} />
        ))}
      </div>

      {result.others.length > 0 && (
        <div className={styles.others}>
          <button
            type="button"
            className={styles.othersToggle}
            aria-expanded={showAll}
            onClick={() => onUpdate({ showAll: !showAll }, true)}
          >
            {showAll ? 'Verberg overige richtingen' : `Bekijk alle richtingen (${result.others.length} meer)`}
          </button>
          {showAll && (
            <ul className={styles.othersList}>
              {result.others.map((s) => (
                <li key={s.direction.id}>
                  <Link to={directionUrl(s.direction.id, prefs)} className={styles.altName}>
                    {s.direction.name}
                  </Link>
                  <span className={styles.altDiff}>
                    {s.direction.summary} {formatCount(s.vacancyCount, 'vacature', 'vacatures')}.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className={styles.footerNote}>
        Weet je al wat je zoekt? <Link to={R_ROUTES.home}>Vacatures zoeken</Link>
        <br />
        De uitleg bij richtingen en functies is algemeen en vereenvoudigd, opgesteld voor dit prototype.
      </p>
    </div>
  );
}
