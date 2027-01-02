import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Icon } from '../../components/common/Icon';
import {
  ACTIVITIES,
  ACTIVITY_SHORT,
  EDUCATION_LEVELS,
  EDUCATION_SHORT,
  ENVIRONMENTS,
  ENVIRONMENT_SHORT,
  INTERESTS,
  INTEREST_SHORT,
  QUESTIONS,
  type Choice,
  type QuestionId,
} from '../data/explore';
import { DIRECTIONS, getDirection, type DirectionId } from '../data/directions';
import { R_VACANCIES } from '../data/vacancies';
import { RedesignLayout } from '../components/RedesignLayout';
import { DirectionCard } from '../components/DirectionCard';
import { FieldCard } from '../components/FieldCard';
import { ChipGroup, LocationField, RadiusField } from '../components/FilterPanel';
import { REDESIGN_TITLE_SUFFIX } from '../hooks/useRedesignState';
import { R_FILTERS, R_RADIUS } from '../lib/filters';
import { loadJourney, rememberJourney } from '../lib/savedJourney';
import { computeRFacets } from '../lib/search';
import { suggestDirections, type SuggestionMode } from '../lib/suggest';
import {
  EMPTY_PRACTICAL,
  EMPTY_PREFS,
  RESULT_STEP,
  R_ROUTES,
  catalogUrl,
  clearAnswer,
  directionResultsState,
  directionUrl,
  exploreUrl,
  hasPractical,
  hasPrefs,
  isAnswered,
  parseExploreState,
  resultsUrl,
  serializeExploreState,
  stateFrom,
  toggleUnsure,
  type ExploreState,
  type ExploreStep,
  type Journey,
} from '../lib/state';
import styles from './explore.module.css';

type Change = (current: ExploreState) => Partial<ExploreState>;
type Update = (change: Change, replace?: boolean) => void;

/**
 * "Ontdek wat bij je past" (R01–R03). Vijf optionele vragen, daarna vakgebieden met uitleg.
 * De status staat in de URL: de terugknop gaat een stap terug en antwoorden blijven bewaard.
 */
export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const explore = useMemo(() => parseExploreState(params), [params]);
  const { step } = explore;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useDocumentTitle(
    step === RESULT_STEP ? 'Vakgebieden om te verkennen' : `Vraag ${step}: ${QUESTIONS[step - 1].title}`,
    REDESIGN_TITLE_SUFFIX,
  );

  // Leest de actuele URL in plaats van de laatst getekende status: een veld dat bij het verlaten
  // wordt opgeslagen en de klik daarna mogen elkaar niet overschrijven.
  const update: Update = (change, replace = false) => {
    const current = parseExploreState(new URLSearchParams(window.location.search));
    const next = { ...current, ...change(current) };
    rememberJourney(current, next);
    setParams(serializeExploreState(next), { replace });
  };

  // Terug van een lijst met alle vacatures (zonder praktische voorkeuren): zet de praktische antwoorden
  // terug die bij deze zelfde antwoorden hoorden. Alleen bij binnenkomst, zodat wissen gewoon werkt.
  useEffect(() => {
    if (step !== RESULT_STEP || !hasPrefs(explore.prefs) || hasPractical(explore.practical)) return;
    const saved = loadJourney();
    if (!saved || !hasPractical(saved.practical) || exploreUrl(saved.prefs) !== exploreUrl(explore.prefs)) return;
    setParams(serializeExploreState({ ...explore, practical: saved.practical }), { replace: true });
  }, []);

  // Bij een nieuwe stap: focus op de kop, zodat toetsenbord- en schermlezergebruikers meteen weten waar ze zijn.
  // (Vergelijken met de vorige stap i.p.v. een "eerste render"-vlag: werkt ook met StrictMode.)
  const previousStep = useRef(step);
  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
    previousStep.current = step;
  }, [step]);

  return (
    <RedesignLayout decorated>
      <div className={styles.page}>
        {step < RESULT_STEP ? (
          <Questions explore={explore} headingRef={headingRef} onUpdate={update} />
        ) : (
          <Suggestions explore={explore} headingRef={headingRef} onUpdate={update} />
        )}
      </div>
    </RedesignLayout>
  );
}

/* ---------- Stap 1–5: vragen ---------- */

interface StepProps {
  explore: ExploreState;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onUpdate: Update;
}

const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Questions({ explore, headingRef, onUpdate }: StepProps) {
  const { step, prefs, practical, editing } = explore;
  const question = QUESTIONS[step - 1];
  const answered = isAnswered(question.id, prefs, practical);
  const unsure = prefs.unsure.includes(question.id);
  const isLast = step === QUESTIONS.length;
  const goTo = (to: number) => onUpdate(() => ({ step: to as ExploreStep }));

  const next = editing
    ? { label: 'Terug naar je suggesties', to: RESULT_STEP }
    : isLast
      ? { label: hasPrefs(prefs) ? 'Bekijk je suggesties' : 'Bekijk voorbeelden', to: RESULT_STEP }
      : { label: answered ? 'Volgende' : 'Vraag overslaan', to: step + 1 };

  return (
    <div className={styles.questionWrap}>
      <p className={styles.eyebrow}>Ontdek wat bij je past</p>
      <Progress explore={explore} onStep={goTo} />
      {step === 1 && !hasPrefs(prefs) && <Resume />}

      <div className={styles.question}>
        <fieldset className={styles.fieldset} aria-describedby="vraag-uitleg">
          <legend className={styles.legend}>
            <span className={styles.stepCount}>
              Vraag {step} van {QUESTIONS.length} · je mag deze vraag overslaan
            </span>
            <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
              {question.title}
            </h1>
          </legend>
          <p className={styles.help} id="vraag-uitleg">
            {question.help}
          </p>
          <QuestionBody explore={explore} onUpdate={onUpdate} />
        </fieldset>

        <p className={styles.answerStatus} role="status">
          {unsure && 'Prima, dat hoef je nu niet te weten. We laten deze vraag buiten beschouwing.'}
        </p>

        <div className={styles.nav}>
          {step > 1 ? (
            <button type="button" className={styles.back} onClick={() => goTo(step - 1)}>
              Vorige
            </button>
          ) : (
            <Link to={R_ROUTES.home} className={styles.back}>
              Naar de startpagina
            </Link>
          )}
          {answered && (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => onUpdate((c) => clearAnswer(question.id, c.prefs, c.practical), true)}
            >
              Wis dit antwoord
            </button>
          )}
          <button type="button" className={`${styles.next} ${styles.navNext}`} onClick={() => goTo(next.to)}>
            {next.label}
          </button>
        </div>
      </div>

      <p className={styles.skipAll}>
        {!isLast && !editing && (
          <button type="button" className={styles.linkButton} onClick={() => goTo(RESULT_STEP)}>
            {hasPrefs(prefs) ? 'Bekijk nu al suggesties met je antwoorden tot nu toe' : 'Sla alle vragen over en bekijk voorbeelden'}
          </button>
        )}
        <span>
          Weet je al wat je zoekt? <Link to={R_ROUTES.home}>Zoek direct op functie of bedrijf</Link>
        </span>
      </p>
    </div>
  );
}

/** Voortgang met de naam van elke vraag. Elke stap is aanklikbaar, want alle vragen zijn optioneel. */
function Progress({ explore, onStep }: { explore: ExploreState; onStep: (step: number) => void }) {
  return (
    <nav aria-label="Vragen">
      <ol className={styles.progress}>
        {QUESTIONS.map((q, i) => {
          const n = i + 1;
          const current = n === explore.step;
          const done = isAnswered(q.id, explore.prefs, explore.practical);
          return (
            <li key={q.id}>
              <button
                type="button"
                className={`${styles.progressStep} ${current ? styles.progressCurrent : ''} ${done ? styles.progressDone : ''}`}
                aria-current={current ? 'step' : undefined}
                onClick={() => onStep(n)}
              >
                <span className={styles.progressLabel}>
                  {done ? <Icon name="check" size={16} /> : <span aria-hidden="true">{n}</span>}
                  <span className={styles.progressName}>{q.short}</span>
                  {done && <span className="visually-hidden"> (beantwoord)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Eerder in dit tabblad antwoorden gegeven? Dan kun je daarmee verder. */
export function Resume() {
  const [saved] = useState(loadJourney);
  if (!saved) return null;
  return (
    <p className={styles.resume}>
      Je hebt eerder vragen beantwoord.{' '}
      <Link to={exploreUrl(saved.prefs, saved.practical, saved.step === 1 ? RESULT_STEP : saved.step)}>Ga verder met je antwoorden</Link>
    </p>
  );
}

function QuestionBody({ explore, onUpdate }: { explore: ExploreState; onUpdate: Update }) {
  const { step, prefs, practical } = explore;
  const { id } = QUESTIONS[step - 1];
  const unsure = (
    <OptionCard
      type={id === 'education' ? 'radio' : 'checkbox'}
      name={id}
      checked={prefs.unsure.includes(id)}
      label="Weet ik nog niet"
      example={id === 'practical' ? 'Je kunt dit later bij de vacatures instellen' : 'Geen probleem, je krijgt ook zonder dit antwoord suggesties'}
      onChange={() => onUpdate((c) => toggleUnsure(id, c.prefs, c.practical), true)}
    />
  );

  if (id === 'practical') {
    const state = stateFrom(prefs, practical);
    const facets = computeRFacets(R_VACANCIES, state);
    const change = (next: (p: ExploreState['practical']) => Partial<ExploreState['practical']>) =>
      onUpdate(
        (c) => ({
          practical: { ...c.practical, ...next(c.practical) },
          prefs: { ...c.prefs, unsure: c.prefs.unsure.filter((q) => q !== 'practical') },
        }),
        true,
      );
    return (
      <>
        <div className={styles.practicalGrid}>
          <LocationField
            value={practical.location}
            onApply={(location) => change((p) => ({ location, radius: location ? p.radius : R_RADIUS.defaultKm }))}
          />
          <RadiusField state={state} facets={facets} onRadius={(radius) => change(() => ({ radius }))} />
          <ChipGroup
            id="hours"
            facets={facets}
            selected={practical.hours}
            hint="Je kunt meerdere kiezen. Het getal is het aantal vacatures."
            onToggle={(_, v) => change((p) => ({ hours: toggle(p.hours, v) }))}
          />
          <ChipGroup
            id="contract"
            facets={facets}
            selected={practical.contract}
            hint="Je kunt meerdere kiezen. Het getal is het aantal vacatures."
            onToggle={(_, v) => change((p) => ({ contract: toggle(p.contract, v) }))}
          />
        </div>
        <div className={styles.grid}>{unsure}</div>
      </>
    );
  }

  if (id === 'education') {
    return (
      <div className={styles.grid}>
        {EDUCATION_LEVELS.map((e) => (
          <OptionCard
            key={e.id}
            type="radio"
            name={id}
            checked={prefs.education === e.id}
            label={e.label}
            example={e.example}
            onChange={() => onUpdate((c) => ({ prefs: { ...clearAnswer(id, c.prefs, c.practical).prefs, education: e.id } }), true)}
          />
        ))}
        {unsure}
      </div>
    );
  }

  const choices: Choice<string>[] = id === 'activities' ? ACTIVITIES : id === 'interests' ? INTERESTS : ENVIRONMENTS;
  const selected: string[] = prefs[id];
  return (
    <div className={styles.grid}>
      {choices.map((choice) => (
        <OptionCard
          key={choice.id}
          type="checkbox"
          name={id}
          checked={selected.includes(choice.id)}
          label={choice.label}
          example={choice.example}
          onChange={() =>
            onUpdate(
              (c) => ({
                prefs: {
                  ...c.prefs,
                  [id]: toggle(c.prefs[id] as string[], choice.id),
                  unsure: c.prefs.unsure.filter((q) => q !== id),
                },
              }),
              true,
            )
          }
        />
      ))}
      {unsure}
    </div>
  );
}

interface OptionCardProps {
  type: 'checkbox' | 'radio';
  name: string;
  checked: boolean;
  label: string;
  example: string;
  onChange: () => void;
}

function OptionCard({ type, name, checked, label, example, onChange }: OptionCardProps) {
  return (
    <label className={`${styles.option} ${checked ? styles.optionChecked : ''}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span>
        <span className={styles.optionLabel}>{label}</span>
        <span className={styles.optionExample}>{example}</span>
      </span>
    </label>
  );
}

/* ---------- Stap 6: suggesties ---------- */

const RESULT_TEXT: Record<SuggestionMode, { title: string; intro: string }> = {
  personal: {
    title: 'Vakgebieden die bij je kunnen passen',
    intro:
      'We vergelijken je antwoorden met wat in elk vakgebied vaak voorkomt. Hoe meer er overeenkomt, hoe hoger een vakgebied staat. Bij elk vakgebied lees je waarom je het ziet.',
  },
  education: {
    title: 'Vakgebieden om te verkennen',
    intro:
      'Je hebt nog niet aangegeven wat je leuk vindt. Daarom zie je vakgebieden met de meeste vacatures op of onder je opleidingsniveau.',
  },
  varied: {
    title: 'Voorbeelden van heel verschillende vakgebieden',
    intro:
      'Deze selectie is voor iedereen hetzelfde, want je hebt nog niets gekozen. Bekijk er een paar en merk wat je wel of juist niet aanspreekt.',
  },
  exhausted: {
    title: 'Andere vakgebieden om te verkennen',
    intro:
      'Je hebt alle vakgebieden verborgen die bij je antwoorden aansluiten. Hieronder staan andere voorbeelden, los van je antwoorden. Je kunt ook je antwoorden aanpassen.',
  },
};

function answerText(id: QuestionId, { prefs, practical }: ExploreState): string | undefined {
  if (prefs.unsure.includes(id)) return 'Weet ik nog niet';
  switch (id) {
    case 'activities':
      return prefs.activities.map((a) => ACTIVITY_SHORT[a]).join(', ') || undefined;
    case 'interests':
      return prefs.interests.map((i) => INTEREST_SHORT[i]).join(', ') || undefined;
    case 'environments':
      return prefs.environments.map((e) => ENVIRONMENT_SHORT[e]).join(', ') || undefined;
    case 'education':
      return prefs.education && EDUCATION_SHORT[prefs.education];
    case 'practical': {
      const label = (filter: 'hours' | 'contract', v: string) => R_FILTERS[filter].options.find((o) => o.value === v)?.label ?? v;
      const parts = [
        practical.location && `${practical.location} (${practical.radius} km)`,
        ...practical.hours.map((v) => label('hours', v)),
        ...practical.contract.map((v) => label('contract', v)),
      ];
      return parts.filter(Boolean).join(', ') || undefined;
    }
  }
}

function Suggestions({ explore, headingRef, onUpdate }: StepProps) {
  const { prefs, practical, showAll } = explore;
  const { rejected } = prefs;
  const result = useMemo(() => suggestDirections(prefs, R_VACANCIES, practical), [prefs, practical]);
  const journey: Journey = { prefs, practical, origin: { via: 'ontdek', search: '' } };
  const lastRejected = getDirection(rejected[rejected.length - 1]);
  const alternatives = lastRejected?.related.filter((r) => !rejected.includes(r.id)) ?? [];
  const rejectedRef = useRef<HTMLDivElement>(null);
  const text = RESULT_TEXT[result.mode];

  const setRejected = (change: (ids: DirectionId[]) => DirectionId[]) =>
    onUpdate((c) => ({ prefs: { ...c.prefs, rejected: change(c.prefs.rejected) } }), true);
  const reject = (id: DirectionId) => {
    setRejected((ids) => [...ids, id]);
    // De knop verdwijnt met de kaart: focus naar de melding met "Ongedaan maken".
    setTimeout(() => rejectedRef.current?.focus(), 50);
  };

  return (
    <div className={styles.suggestions}>
      <p className={styles.eyebrow}>Ontdek wat bij je past</p>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        {text.title}
      </h1>
      <p className={styles.lead}>{text.intro}</p>
      <p className={styles.disclaimer}>
        Dit zijn mogelijkheden om te verkennen, geen beroepskeuzetest of loopbaanadvies. Jij bepaalt wat je verder bekijkt.
      </p>

      <section className={styles.answers} aria-labelledby="antwoorden">
        <h2 id="antwoorden" className={styles.answersTitle}>
          Jouw antwoorden
        </h2>
        <dl className={styles.answerList}>
          {QUESTIONS.map((q, i) => {
            const answer = answerText(q.id, explore);
            return (
              <div key={q.id} className={styles.answer}>
                <dt>{q.short}</dt>
                <dd className={answer ? undefined : styles.noAnswer}>{answer ?? 'Overgeslagen'}</dd>
                <dd>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => onUpdate(() => ({ step: (i + 1) as ExploreStep, editing: true }))}
                  >
                    {answer ? 'Wijzig' : 'Invullen'}
                    <span className="visually-hidden">: {q.short}</span>
                  </button>
                </dd>
              </div>
            );
          })}
        </dl>
        {(hasPrefs(prefs) || rejected.length > 0) && (
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => onUpdate(() => ({ step: 1, prefs: EMPTY_PREFS, practical: EMPTY_PRACTICAL, editing: false, showAll: false }))}
          >
            Wis alles en begin opnieuw
          </button>
        )}
      </section>

      {lastRejected && (
        <div className={styles.rejected} ref={rejectedRef} tabIndex={-1} role="group" aria-label="Verborgen vakgebied">
          <p>
            Je hebt ‘{lastRejected.name}’ verborgen.{' '}
            <button type="button" className={styles.linkButton} onClick={() => setRejected((ids) => ids.slice(0, -1))}>
              Ongedaan maken
            </button>
            {rejected.length > 1 && (
              <>
                {' '}of{' '}
                <button type="button" className={styles.linkButton} onClick={() => setRejected(() => [])}>
                  toon alle {rejected.length} verborgen vakgebieden weer
                </button>
              </>
            )}
          </p>
          {alternatives.length > 0 && (
            <>
              <h2 className={styles.altTitle}>Lijkt erop, maar net anders</h2>
              <ul className={styles.altList}>
                {alternatives.map((r) => (
                  <AlternativeItem key={r.id} id={r.id} difference={r.difference} journey={journey} />
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <div className={styles.cards}>
        {result.suggestions.map((s) => (
          <DirectionCard key={s.direction.id} suggestion={s} journey={journey} onReject={() => reject(s.direction.id)} />
        ))}
      </div>

      <div className={styles.others}>
        {result.more.length > 0 && (
          <>
            <button
              type="button"
              className={styles.othersToggle}
              aria-expanded={showAll}
              onClick={() => onUpdate((c) => ({ showAll: !c.showAll }), true)}
            >
              {showAll ? 'Toon minder' : `Toon nog ${result.more.length} vakgebieden met minder overeenkomsten`}
            </button>
            {showAll && (
              <ul className={styles.fieldGrid}>
                {result.more.map((s) => (
                  <li key={s.direction.id}>
                    <FieldCard direction={s.direction} journey={journey} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <Link to={catalogUrl('', undefined, journey)} className={styles.moreLink}>
          Bekijk alle {DIRECTIONS.length} vakgebieden
        </Link>
      </div>

      <FooterNote />
    </div>
  );
}

/** Verwant vakgebied met het verschil erbij. */
export function AlternativeItem({ id, difference, journey }: { id: DirectionId; difference: string; journey: Journey }) {
  const direction = getDirection(id);
  if (!direction) return null;
  return (
    <li>
      <div>
        <Link to={directionUrl(id, journey)} className={styles.altName}>
          {direction.name}
        </Link>
        <span className={styles.altDiff}>Verschil: {difference}</span>
      </div>
      <Link to={resultsUrl(directionResultsState(id, { ...journey, practical: EMPTY_PRACTICAL }))} className={styles.altVacancies}>
        Bekijk vacatures<span className="visually-hidden"> in {direction.name}</span>
      </Link>
    </li>
  );
}

export function FooterNote({ children }: { children?: ReactNode }) {
  return (
    <p className={styles.footerNote}>
      {children}
      Weet je al wat je zoekt? <Link to={R_ROUTES.home}>Zoek direct op functie of bedrijf</Link>
      <br />
      De uitleg over vakgebieden en functies is algemeen en vereenvoudigd. Controleer opleidingseisen altijd bij de opleiding of werkgever.
    </p>
  );
}
