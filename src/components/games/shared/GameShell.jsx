import React from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useHeaderTone } from '../../Layout/headerTone';
import { AnimatedNumber, FLIGHT_MS, useScoreFlights } from './ScoreFlight';

export const TEAM_STYLES = {
  teamA: { name: 'Team A', solid: 'bg-brand-blue', text: 'text-brand-blue', ring: 'ring-brand-blue' },
  teamB: { name: 'Team B', solid: 'bg-rose-600', text: 'text-rose-600', ring: 'ring-rose-600' },
};

/* Scoreboard for team play: the team whose turn it is stands out. */
export const TeamScoreboard = ({ teams, currentTeam, tone = 'dark', registerTarget }) => (
  <div className="flex items-center gap-2" aria-label="Team scores">
    {['teamA', 'teamB'].map((key) => {
      const t = TEAM_STYLES[key];
      const active = currentTeam === key;
      return (
        <div
          key={key}
          ref={registerTarget ? registerTarget(key) : undefined}
          className={`flex items-baseline gap-2 rounded-full px-3.5 py-1.5 transition-colors duration-200 ${
            active
              ? `${t.solid} text-white`
              : tone === 'dark'
              ? 'bg-white/10 text-white/80'
              : 'bg-white text-ink'
          }`}
          aria-current={active ? 'true' : undefined}
        >
          <span className="text-sm font-semibold">{t.name}</span>
          <span className="text-lg font-bold tabular-nums">
            <AnimatedNumber value={teams[key]} delayUp={registerTarget ? FLIGHT_MS - 120 : 0} />
          </span>
        </div>
      );
    })}
  </div>
);

/*
 * The frame every game is played in: a bar with the way back, the game's name in its colour,
 * progress and the score, above a full-width stage. tone="dark" is the projector-friendly stage.
 */
const GameShell = ({
  title,
  accent = 'bg-brand-blue',
  onExit,
  exitLabel = 'All games',
  progress, // { current, total }
  score, // solo score node
  teamMode,
  teams,
  currentTeam,
  tone = 'dark',
  children,
}) => {
  const dark = tone === 'dark';
  useHeaderTone(dark ? 'dark' : 'paper');
  const pct = progress && progress.total ? Math.round((progress.current / progress.total) * 100) : null;
  const flights = useScoreFlights(
    teamMode ? { teamA: teams?.teamA ?? 0, teamB: teams?.teamB ?? 0 } : score != null ? { solo: score } : {},
    { teamA: TEAM_STYLES.teamA.solid, teamB: TEAM_STYLES.teamB.solid }
  );

  return (
    <section className={`${dark ? 'bg-night text-white' : 'bg-paper-tone text-ink'} min-h-[calc(100svh-4.5rem)] flex flex-col`}>
      <div className="container mx-auto px-4 pt-5 md:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className={`inline-flex items-center gap-2 min-h-[44px] pr-2 font-semibold rounded-btn focus-visible:outline-none focus-visible:ring-2 ${
                dark ? 'text-white/85 hover:text-white focus-visible:ring-white' : 'text-ink/80 hover:text-ink focus-visible:ring-brand-blue'
              }`}
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              {exitLabel}
            </button>
            <span className="flex items-center gap-2 min-w-0">
              <span className={`w-3 h-3 rounded-full flex-shrink-0 ${accent}`} aria-hidden="true" />
              <span className="font-semibold truncate">{title}</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            {progress && (
              <span className={`text-sm tabular-nums ${dark ? 'text-white/80' : 'text-ink/75'}`}>
                {progress.current} of {progress.total}
              </span>
            )}
            {teamMode ? (
              <TeamScoreboard teams={teams} currentTeam={currentTeam} tone={tone} registerTarget={flights.register} />
            ) : (
              score != null && (
                <span
                  ref={flights.register('solo')}
                  className={`inline-block rounded-full px-3.5 py-1.5 text-sm font-semibold ${dark ? 'bg-white/10' : 'bg-white'}`}
                >
                  Score{' '}
                  <span className="text-lg font-bold tabular-nums ml-1">
                    <AnimatedNumber value={score} delayUp={FLIGHT_MS - 120} />
                  </span>
                </span>
              )
            )}
          </div>
        </div>
        {pct != null && (
          <div
            role="progressbar"
            aria-label="Progress"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className={`mt-4 h-1.5 w-full rounded-full overflow-hidden ${dark ? 'bg-white/15' : 'bg-ink/10'}`}
          >
            <div className={`h-full rounded-full transition-[width] duration-500 ease-in-out ${accent}`} style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
      {/* The stage arrives after the frame: the container moves first, its parts follow. */}
      <div className="flex-1 flex animate-stage-in motion-reduce:animate-none">{children}</div>
      {flights.layer}
    </section>
  );
};

/* One answer. state: idle | correct | wrong | dimmed. Shows its key (A–D) so a room can call it out. */
export const OptionButton = ({ letter, state = 'idle', onClick, disabled, children, lang }) => {
  const styles = {
    idle: 'bg-white/10 hover:bg-white/20 text-white',
    correct: 'bg-emerald-600 text-white',
    wrong: 'bg-rose-600 text-white',
    dimmed: 'bg-white/5 text-white/45',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      lang={lang}
      className={`w-full min-h-[64px] flex items-center gap-4 rounded-2xl px-4 md:px-5 py-3 text-left text-lg md:text-xl font-medium transition-[background-color,color,transform] duration-200 ease-out enabled:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night disabled:cursor-default ${styles[state]} ${
        state === 'correct' ? 'animate-correct-pop motion-reduce:animate-none' : ''
      }`}
    >
      <span
        className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center text-base font-bold ${
          state === 'idle' ? 'bg-white/15' : 'bg-black/15'
        }`}
        aria-hidden="true"
      >
        {state === 'correct' ? <Check className="w-5 h-5" /> : state === 'wrong' ? <X className="w-5 h-5" /> : letter}
      </span>
      <span className="flex-1">{children}</span>
    </button>
  );
};

export default GameShell;
