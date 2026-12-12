import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { useSlidingIndicator } from '../../UI/motion';
import GameShell, { TEAM_STYLES, TeamScoreboard } from './GameShell';
import { AnimatedNumber, CountUpText } from './ScoreFlight';

const PHOTO = (id, w) => `${process.env.PUBLIC_URL}/verses/${id}-${w}.webp`;

/* A row of mutually exclusive choices, used for every setup option.
   One highlight slides to the chosen option (see useSlidingIndicator). */
const ChoiceContext = createContext({ ready: false });

const PHONE_LAYOUTS = {
  segmented: 'max-md:grid max-md:grid-cols-2 max-md:gap-1 max-md:rounded-2xl max-md:bg-ink/[0.06] max-md:p-1',
  rows: 'max-md:flex-col max-md:flex-nowrap max-md:gap-0 max-md:rounded-2xl max-md:bg-white max-md:p-1',
  grid: 'max-md:grid max-md:grid-cols-6 max-md:gap-2',
};
const PHONE_CHOICES = {
  segmented: 'max-md:rounded-xl max-md:px-2 max-md:text-center',
  rows: 'max-md:w-full max-md:flex-none max-md:rounded-xl max-md:px-3',
  grid: 'max-md:px-0 max-md:text-center',
};

export const ChoiceGroup = ({ label, children, hint, layout }) => {
  const slider = useSlidingIndicator();
  return (
    <fieldset className="mt-6 first-of-type:max-md:mt-0 md:mt-10">
      <legend className="text-[13px] font-semibold text-ink/75 md:text-lg md:text-ink">{label}</legend>
      {hint && <p className="mt-1 text-base text-ink/75 max-md:hidden">{hint}</p>}
      <div ref={slider.containerRef} className={`relative isolate mt-2 flex flex-wrap gap-2 md:mt-4 md:gap-2.5 ${PHONE_LAYOUTS[layout] || ''}`}>
        <span aria-hidden="true" className={`z-[1] rounded-2xl bg-brand-blue ${layout && layout !== 'grid' ? 'max-md:rounded-xl' : ''}`} style={slider.indicatorStyle} />
        <ChoiceContext.Provider value={{ ready: slider.ready, layout }}>{children}</ChoiceContext.Provider>
      </div>
    </fieldset>
  );
};

export const Choice = ({ selected, onClick, children, wide, lang }) => {
  const { ready, layout } = useContext(ChoiceContext);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      lang={lang}
      className={`group relative min-h-[48px] rounded-2xl px-5 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 ${
        wide ? 'flex-1 min-w-[12rem]' : ''
      } ${selected ? 'text-white' : 'text-ink'} ${PHONE_CHOICES[layout] || ''}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 rounded-2xl transition-colors duration-200 ${
          selected && !ready ? 'bg-brand-blue' : 'bg-white group-hover:bg-sky-tint-1'
        } ${layout === 'segmented' ? 'max-md:rounded-xl' : ''} ${
          layout === 'segmented' && !(selected && !ready) ? 'max-md:bg-transparent' : ''
        }`}
      />
      <span className="relative z-[2] block">{children}</span>
    </button>
  );
};

/* English / Malayalam, the same control in every game that has both. */
export const LanguageChoice = ({ language, onChange, counts }) => (
  <ChoiceGroup label="Language" layout="segmented">
    <Choice selected={language === 'english'} onClick={() => onChange('english')}>
      English{counts && <span className="ml-2 text-sm opacity-80">{counts.english}</span>}
    </Choice>
    <Choice selected={language === 'malayalam'} onClick={() => onChange('malayalam')} lang="ml">
      മലയാളം{' '}
      <span lang="en" className="max-md:sr-only">Malayalam</span>
      {counts && <span lang="en" className="ml-2 text-sm opacity-80">{counts.malayalam}</span>}
    </Choice>
  </ChoiceGroup>
);

/* The rules, on phones: a sheet from the bottom, so the choices and Start stay on screen. */
const RulesSheet = ({ intro, rules, onClose }) => {
  const closeRef = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
      <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="flex-1 bg-night/50" />
      <div className="bg-night/50">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rules-title"
          className="max-h-[80svh] overflow-y-auto rounded-t-3xl bg-white px-4 pb-4 pt-6 text-ink animate-rise-in motion-reduce:animate-none"
        >
          <h2 id="rules-title" className="font-display text-2xl font-semibold">How to play</h2>
          <p className="mt-3 text-base leading-relaxed">{intro}</p>
          {rules && rules.length > 0 && (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base marker:text-ink/40">
              {rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="mt-6 min-h-[52px] w-full rounded-2xl bg-ink text-lg font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
          >
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

/* The one screen before a game: what it is, the rules, the choices, and Start.
   On phones the rules sit behind "How to play" and Start is pinned to the bottom. */
export const SetupScreen = ({
  title,
  accent,
  onExit,
  teamMode,
  teams,
  currentTeam,
  intro,
  rules,
  children,
  startLabel,
  onStart,
}) => {
  const [helpOpen, setHelpOpen] = useState(false);
  const closeHelp = useRef(() => setHelpOpen(false)).current;
  // With nothing to choose (Scrambled), the screen has room for the rules themselves.
  const hasChoices = React.Children.count(children) > 0;
  const phoneRules = hasChoices ? 'max-md:hidden' : '';

  return (
    <GameShell title={title} accent={accent} onExit={onExit} teamMode={teamMode} teams={teams} currentTeam={currentTeam} tone="light" setup>
      <div className="container mx-auto flex flex-col px-4 md:block md:py-16">
        <div className="flex max-w-3xl flex-1 flex-col pb-6 md:block md:pb-0">
          <div className="flex min-h-[64px] items-center gap-1 md:block md:min-h-0">
            <button
              type="button"
              onClick={onExit}
              aria-label="All games"
              className="-ml-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue md:hidden"
            >
              <ArrowLeft className="h-[22px] w-[22px]" aria-hidden="true" />
            </button>
            <h1 className="min-w-0 flex-1 font-display text-[28px] leading-tight text-ink md:text-7xl md:leading-[1.02] md:tracking-[-0.015em]">
              {title}
            </h1>
            {hasChoices && (
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="min-h-[44px] shrink-0 rounded-btn text-[15px] font-semibold text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue md:hidden"
              >
                How to play
              </button>
            )}
          </div>
          {teamMode && (
            <div className="mb-4 md:hidden">
              <TeamScoreboard teams={teams} currentTeam={currentTeam} tone="light" />
            </div>
          )}
          <p className={`mt-2 md:mt-5 text-base md:text-xl leading-relaxed text-ink max-w-[52ch] ${phoneRules}`}>{intro}</p>
          {rules && rules.length > 0 && (
            <ul className={`mt-4 md:mt-6 space-y-2 text-base md:text-lg text-ink/85 max-w-[56ch] list-disc pl-5 marker:text-ink/40 ${phoneRules}`}>
              {rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
          <div>{children}</div>
        </div>
        <div className="sticky bottom-0 z-10 -mx-4 mt-auto bg-white px-4 py-3 shadow-[0_-8px_24px_-12px_rgb(14_23_38/0.25)] md:static md:mx-0 md:mt-12 md:bg-transparent md:p-0 md:shadow-none">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center justify-center min-h-[52px] md:min-h-[56px] w-full sm:w-auto rounded-2xl bg-ink px-10 text-lg font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
          >
            {startLabel}
          </button>
        </div>
      </div>
      {helpOpen && <RulesSheet intro={intro} rules={rules} onClose={closeHelp} />}
    </GameShell>
  );
};

const darkButton = {
  primary:
    'min-h-[52px] rounded-2xl bg-white px-8 text-lg font-semibold text-night hover:bg-white/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night disabled:opacity-50',
  secondary:
    'min-h-[52px] rounded-2xl bg-white/10 px-6 text-lg font-semibold text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50',
  link:
    'min-h-[52px] px-4 text-lg font-semibold text-white/85 underline underline-offset-4 decoration-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-btn',
};
export const DarkButton = React.forwardRef(({ variant = 'primary', className = '', ...props }, ref) => (
  <button ref={ref} type="button" className={`${darkButton[variant]} ${className}`} {...props} />
));

/* The end of a game, over one of the Holy Land photographs. */
export const ResultsScreen = ({
  gameName,
  detail,
  photo = 'psalm-121',
  teamMode,
  teams,
  soloHeadline,
  soloLine,
  onPlayAgain,
  onChangeSettings,
  onExit,
}) => {
  const winner = teams.teamA === teams.teamB ? null : teams.teamA > teams.teamB ? 'teamA' : 'teamB';
  return (
    <section className="relative isolate overflow-hidden bg-night text-white min-h-[calc(100svh-4.5rem)] flex items-end animate-wipe-in motion-reduce:animate-none">
      <img
        src={PHOTO(photo, 1920)}
        srcSet={`${PHOTO(photo, 960)} 960w, ${PHOTO(photo, 1920)} 1920w`}
        sizes="100vw"
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/30" aria-hidden="true" />
      <div className="container mx-auto px-4 py-14 md:py-20 stagger-in" style={{ '--stagger-base': '250ms' }}>
        <p className="text-lg text-white/85">
          {gameName}
          {detail ? ` · ${detail}` : ''}
        </p>
        {teamMode ? (
          <>
            <h1 className="mt-3 font-display text-6xl md:text-8xl leading-none tracking-[-0.02em]">
              {winner ? `${TEAM_STYLES[winner].name} wins` : 'It’s a tie'}
            </h1>
            <div className="mt-8 flex flex-wrap gap-3">
              {['teamA', 'teamB'].map((k) => (
                <div key={k} className={`rounded-2xl px-6 py-4 ${k === winner ? TEAM_STYLES[k].solid : 'bg-white/10'}`}>
                  <p className="text-base font-semibold">{TEAM_STYLES[k].name}</p>
                  <p className="text-4xl font-bold tabular-nums">
                    <AnimatedNumber value={teams[k]} from={0} duration={900} />
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-base text-white/80">Team scores carry across games until you reset them on the games page.</p>
          </>
        ) : (
          <>
            <h1 className="mt-3 font-display text-6xl md:text-8xl leading-none tracking-[-0.02em] tabular-nums">
              <CountUpText text={soloHeadline} />
            </h1>
            {soloLine && <p className="mt-5 text-xl md:text-2xl text-white/90">{soloLine}</p>}
          </>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <DarkButton onClick={onPlayAgain}>Play again</DarkButton>
          {onChangeSettings && (
            <DarkButton variant="secondary" onClick={onChangeSettings}>
              Change settings
            </DarkButton>
          )}
          <DarkButton variant="link" onClick={onExit}>
            All games
          </DarkButton>
        </div>
      </div>
    </section>
  );
};

/* Seconds left, as a number and a draining bar that warms as time runs out. */
export const TimerBar = ({ seconds, total, label = 'Time left' }) => {
  const pct = Math.max(0, Math.min(100, (seconds / total) * 100));
  const tone = pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-amber-400' : 'bg-rose-500';
  return (
    <div className="flex items-center gap-4" role="timer" aria-label={`${label}: ${seconds} seconds`}>
      <span className="text-3xl md:text-4xl font-bold tabular-nums w-[3ch] text-right" aria-hidden="true">
        {seconds}
      </span>
      <div className="flex-1 h-2.5 rounded-full bg-white/15 overflow-hidden" aria-hidden="true">
        <div className={`h-full rounded-full ${tone} transition-[width] duration-1000 ease-linear`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/* "It's this team's turn", shown above the thing being guessed. */
export const TurnChip = ({ team }) =>
  team ? (
    <span
      key={team}
      className={`rounded-full px-4 py-1.5 text-base font-semibold text-white animate-pop-in motion-reduce:animate-none ${TEAM_STYLES[team].solid}`}
    >
      {TEAM_STYLES[team].name}’s turn
    </span>
  ) : null;

/* A typed answer on the dark stage. */
export const GuessInput = React.forwardRef(({ value, onChange, onSubmit, label, placeholder, submitLabel = 'Check', error, lang, autoCapitalize = 'off', children }, ref) => (
  <form
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit();
    }}
    className="w-full"
  >
    <label className="sr-only" htmlFor="game-guess">
      {label}
    </label>
    <div className="flex flex-col sm:flex-row gap-3">
      <input
        ref={ref}
        id="game-guess"
        type="text"
        lang={lang}
        autoComplete="off"
        autoCapitalize={autoCapitalize}
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-h-[60px] rounded-2xl bg-white px-5 text-xl md:text-2xl font-semibold text-night placeholder:text-night/40 focus:outline-none focus:ring-4 focus:ring-white/40"
      />
      <button
        type="submit"
        className="min-h-[60px] rounded-2xl bg-brand-blue px-8 text-lg font-semibold text-white hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night"
      >
        {submitLabel}
      </button>
    </div>
    <div className="min-h-[2rem] mt-3" aria-live="assertive">
      {error && <p className="text-lg font-medium text-rose-300">{error}</p>}
    </div>
    {children}
  </form>
));
