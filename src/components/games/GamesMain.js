import React, { useEffect, useState } from 'react';
import { HelpCircle, Shuffle, UserSquare2, ListOrdered, Hourglass, SmilePlus, ArrowRight, RotateCcw } from 'lucide-react';
import BibleQuiz from './components/BibleQuiz';
import ScrambledChapters from './components/ScrambledChapters';
import WhoAmIGame from './components/WhoAmIGame';
import BibleBookOrder from './components/BibleBookOrder';
import BibleTimeline from './components/BibleTimeline';
import EmojiParables from './components/EmojiParables';
import { TeamScoreboard } from './shared/GameShell';

const GAMES = [
  {
    id: 'quiz',
    name: 'Bible Quiz',
    short: 'Four options, whole Bible or one book.',
    icon: HelpCircle,
    color: 'bg-brand-blue',
    card: 'sm:bg-brand-blue',
    how: 'Four options per question, from the whole Bible or one book. English or Malayalam.',
  },
  {
    id: 'scrambled',
    name: 'Scrambled',
    short: 'Unjumble books and names in 75 seconds.',
    icon: Shuffle,
    color: 'bg-emerald-600',
    card: 'sm:bg-emerald-600',
    how: 'The letters of a Bible book or name are jumbled. Solve as many as you can in 75 seconds.',
  },
  {
    id: 'whoami',
    name: 'Who Am I?',
    short: 'Name the character from the clues.',
    icon: UserSquare2,
    color: 'bg-amber-500',
    card: 'sm:bg-amber-500',
    how: 'A new clue every 20 seconds. Name the Bible character in as few clues as you can.',
  },
  {
    id: 'bookorder',
    name: 'Book Order',
    short: 'Put the books in Bible order.',
    icon: ListOrdered,
    color: 'bg-purple-600',
    card: 'sm:bg-purple-600',
    how: 'Drag, swap or nudge a handful of books into the order they appear in the Bible.',
  },
  {
    id: 'timeline',
    name: 'Timeline',
    short: 'Put events in the order they happened.',
    icon: Hourglass,
    color: 'bg-indigo-600',
    card: 'sm:bg-indigo-600',
    how: 'Arrange events from Creation onwards into the order they happened.',
  },
  {
    id: 'emojis',
    name: 'Emoji Parables',
    short: 'Guess the parable from its emojis.',
    icon: SmilePlus,
    color: 'bg-rose-600',
    card: 'sm:bg-rose-600',
    how: 'A parable told only in emojis. Guess which one it is.',
  },
];

// Every game renders inside the shared full-width GameShell.
const SHELL_GAMES = {
  quiz: BibleQuiz,
  scrambled: ScrambledChapters,
  whoami: WhoAmIGame,
  bookorder: BibleBookOrder,
  timeline: BibleTimeline,
  emojis: EmojiParables,
};

function GamesMain() {
  const [currentGame, setCurrentGame] = useState('menu');
  const [teamMode, setTeamMode] = useState(false);
  const [teams, setTeams] = useState({ teamA: 0, teamB: 0 });
  const [currentTeam, setCurrentTeam] = useState('teamA');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentGame]);

  const chooseMode = (team) => {
    setTeamMode(team);
    setTeams({ teamA: 0, teamB: 0 });
    setCurrentTeam('teamA');
  };

  const resetScores = () => {
    setTeams({ teamA: 0, teamB: 0 });
    setCurrentTeam('teamA');
  };

  const backToMenu = () => setCurrentGame('menu');

  const gameProps = { onBack: backToMenu, teamMode, teams, setTeams, currentTeam, setCurrentTeam };

  if (currentGame === 'menu') {
    return (
      <div className="bg-white text-ink">
        {/* Title band */}
        <section className="bg-night text-white">
          <div className="container mx-auto px-4 pt-6 pb-6 md:pt-20 md:pb-16 grid gap-6 md:gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl md:text-8xl leading-[1.1] md:leading-[0.98] tracking-[-0.02em] max-w-[14ch]">
                Youth Bible Challenge
              </h1>
              <p className="hidden md:block mt-5 text-xl leading-relaxed text-white/90 max-w-[48ch]">
                Six games to play on your own, or with the room split into two teams on the big screen.
              </p>
            </div>

            <div className="hidden md:block lg:col-span-5 lg:justify-self-end">
              <p id="play-mode-label" className="text-base md:text-lg font-semibold">How are you playing?</p>
              <div
                role="radiogroup"
                aria-labelledby="play-mode-label"
                className="mt-3 inline-flex rounded-2xl bg-white/10 p-1"
              >
                {[
                  { team: false, label: 'Solo' },
                  { team: true, label: 'Team A vs Team B' },
                ].map((m) => {
                  const on = teamMode === m.team;
                  return (
                    <button
                      key={m.label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => !on && chooseMode(m.team)}
                      className={`min-h-[48px] rounded-xl px-5 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        on ? 'bg-white text-night' : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {teamMode ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <TeamScoreboard teams={teams} currentTeam={currentTeam} />
                    <button
                      type="button"
                      onClick={resetScores}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-semibold text-white/80 hover:text-white rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Reset scores
                    </button>
                  </div>
                  <p className="mt-3 text-base text-white/80 max-w-[40ch]">
                    Scores carry across games until you reset them, so you can play several rounds.
                  </p>
                </>
              ) : (
                <p className="hidden md:block mt-4 text-base text-white/80 max-w-[40ch]">
                  Choose teams to split the room in two and keep score across every game.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* The six games */}
        <section className="bg-paper-tone py-6 sm:py-12 md:py-16">
          <div className="container mx-auto px-4">
            <h2 className="sr-only">Choose a game</h2>

            {/* Phones: the way of playing sits just above the games, where the choice is made */}
            <div className="md:hidden mb-4">
              <p id="play-mode-label-phone" className="mb-2 text-sm font-semibold text-slate-body">
                How are you playing?
              </p>
              <div role="radiogroup" aria-labelledby="play-mode-label-phone" className="grid grid-cols-[1fr_2fr] rounded-2xl bg-ink/5 p-1">
                {[
                  { team: false, label: 'Solo' },
                  { team: true, label: 'Team A vs Team B' },
                ].map((m) => {
                  const on = teamMode === m.team;
                  return (
                    <button
                      key={m.label}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => !on && chooseMode(m.team)}
                      className={`min-h-[44px] whitespace-nowrap rounded-xl px-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        on ? 'bg-white text-ink' : 'text-ink/70'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              {teamMode && (
                <div className="mt-3 flex items-center justify-between gap-2">
                  <TeamScoreboard teams={teams} currentTeam={currentTeam} tone="light" />
                  <button
                    type="button"
                    onClick={resetScores}
                    className="inline-flex shrink-0 items-center gap-1 min-h-[44px] whitespace-nowrap pl-2 text-sm font-semibold text-ink/70 rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Reset<span className="max-[379px]:sr-only"> scores</span>
                    </span>
                  </button>
                </div>
              )}
            </div>
            <ul className="grid gap-2.5 sm:gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-in">
              {GAMES.map((g) => (
                <li key={g.id}>
                  {/* Phones: a compact row (colour tile, name, one line, arrow), so all six fit in about a screen.
                      From sm up: the big coloured card. */}
                  <button
                    type="button"
                    onClick={() => setCurrentGame(g.id)}
                    className={`group w-full h-full flex items-center gap-4 rounded-2xl bg-white p-3 pr-4 text-left text-ink transition-[transform,box-shadow] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper-tone ${g.card} sm:text-white sm:flex-col sm:items-stretch sm:justify-between sm:gap-0 sm:p-6 md:p-7 sm:min-h-[13rem] md:min-h-[15rem] sm:hover:-translate-y-1 sm:active:translate-y-0 sm:active:scale-100`}
                  >
                    <span
                      className={`${g.color} sm:bg-transparent flex-shrink-0 w-14 h-14 sm:w-auto sm:h-auto rounded-xl flex items-center justify-center sm:justify-start text-white`}
                      aria-hidden="true"
                    >
                      <g.icon className="w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10" />
                    </span>
                    <span className="flex-1 min-w-0 sm:flex-none sm:mt-8 block">
                      <span className="block text-lg sm:text-2xl md:text-3xl font-bold tracking-[-0.01em]">{g.name}</span>
                      <span className="sm:hidden mt-0.5 block text-[15px] leading-snug text-ink/75">{g.short}</span>
                      <span className="hidden sm:block mt-2 text-base leading-snug text-white/90">{g.how}</span>
                      <span className="hidden sm:inline-flex mt-4 items-center gap-1.5 text-base font-semibold">
                        Play
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </span>
                    <ArrowRight className="sm:hidden w-5 h-5 flex-shrink-0 text-ink/50" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    );
  }

  const Game = SHELL_GAMES[currentGame];
  return Game ? <Game {...gameProps} /> : null;
}

export default GamesMain;
