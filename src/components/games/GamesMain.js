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
    icon: HelpCircle,
    color: 'bg-brand-blue',
    how: 'Four options per question, from the whole Bible or one book. English or Malayalam.',
  },
  {
    id: 'scrambled',
    name: 'Scrambled',
    icon: Shuffle,
    color: 'bg-emerald-600',
    how: 'The letters of a Bible book or name are jumbled. Solve as many as you can in 75 seconds.',
  },
  {
    id: 'whoami',
    name: 'Who Am I?',
    icon: UserSquare2,
    color: 'bg-amber-500',
    how: 'A new clue every 20 seconds. Name the Bible character in as few clues as you can.',
  },
  {
    id: 'bookorder',
    name: 'Book Order',
    icon: ListOrdered,
    color: 'bg-purple-600',
    how: 'Drag, swap or nudge a handful of books into the order they appear in the Bible.',
  },
  {
    id: 'timeline',
    name: 'Timeline',
    icon: Hourglass,
    color: 'bg-indigo-600',
    how: 'Arrange events from Creation onwards into the order they happened.',
  },
  {
    id: 'emojis',
    name: 'Emoji Parables',
    icon: SmilePlus,
    color: 'bg-rose-600',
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
          <div className="container mx-auto px-4 pt-14 pb-12 md:pt-20 md:pb-16 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="font-display text-5xl md:text-8xl leading-[0.98] tracking-[-0.02em] max-w-[14ch]">
                Youth Bible Challenge
              </h1>
              <p className="mt-5 text-lg md:text-xl leading-relaxed text-white/90 max-w-[48ch]">
                Six games to play on your own, or with the room split into two teams on the big screen.
              </p>
            </div>

            <div className="lg:col-span-5 lg:justify-self-end">
              <p id="play-mode-label" className="text-lg font-semibold">How are you playing?</p>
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
                <p className="mt-4 text-base text-white/80 max-w-[40ch]">
                  Choose teams to split the room in two and keep score across every game.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* The six games */}
        <section className="bg-paper-tone py-12 md:py-16">
          <div className="container mx-auto px-4">
            <h2 className="sr-only">Choose a game</h2>
            <ul className="grid gap-3 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GAMES.map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => setCurrentGame(g.id)}
                    className={`${g.color} group w-full h-full sm:min-h-[13rem] md:min-h-[15rem] flex flex-col justify-between rounded-2xl p-6 md:p-7 text-left text-white transition-transform duration-300 hover:-translate-y-1 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper-tone`}
                  >
                    <g.icon className="w-9 h-9 md:w-10 md:h-10" aria-hidden="true" />
                    <span className="mt-5 sm:mt-8 block">
                      <span className="block text-2xl md:text-3xl font-bold tracking-[-0.01em]">{g.name}</span>
                      <span className="mt-2 block text-base leading-snug text-white/90">{g.how}</span>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-base font-semibold">
                        Play
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </span>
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
