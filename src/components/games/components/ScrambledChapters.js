import React, { useState, useEffect, useRef, useCallback } from 'react';
import { bibleBooks, bibleBooks2 } from '../../../data/games/scrambledData';
import { useFinishBeat } from '../../UI/motion';
import GameShell, { TEAM_STYLES } from '../shared/GameShell';
import { SetupScreen, ResultsScreen, TimerBar, TurnChip, GuessInput, DarkButton } from '../shared/GameScreens';

const ROUND_SECONDS = 75;
const POINTS_PER_WORD = 15;

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Jumble the letters, making sure the result never spells the word itself.
const scramble = (word) => {
  let out = word;
  for (let tries = 0; tries < 8 && out === word; tries++) out = shuffle(word.split('')).join('');
  return out;
};

const ScrambledChapters = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const [phase, setPhase] = useState('setup'); // setup | ready | playing | results
  const { finishing, finish } = useFinishBeat();
  const [roundTeam, setRoundTeam] = useState(null); // teamA | teamB | null (solo)
  const [words, setWords] = useState([]);
  const [index, setIndex] = useState(0);
  const [jumbled, setJumbled] = useState('');
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [solved, setSolved] = useState({ solo: 0, teamA: 0, teamB: 0 });
  const [flash, setFlash] = useState(null); // { kind: 'right' | 'skip', word }
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const word = words[index];

  const startRound = (team) => {
    const list = shuffle(team === 'teamB' ? bibleBooks2 : bibleBooks);
    setWords(list);
    setIndex(0);
    setJumbled(scramble(list[0]));
    setInput('');
    setFlash(null);
    setError('');
    setTimeLeft(ROUND_SECONDS);
    setPhase('playing');
  };

  const begin = () => {
    setSolved({ solo: 0, teamA: 0, teamB: 0 });
    if (teamMode) {
      setRoundTeam('teamA');
      setCurrentTeam('teamA');
      setPhase('ready');
    } else {
      setRoundTeam(null);
      startRound(null);
    }
    window.scrollTo({ top: 0 });
  };

  const nextWord = useCallback(() => {
    const next = (index + 1) % words.length;
    setIndex(next);
    setJumbled(scramble(words[next]));
    setInput('');
    setError('');
  }, [index, words]);

  const endRound = useCallback(() => {
    if (teamMode && roundTeam === 'teamA') {
      setRoundTeam('teamB');
      setCurrentTeam('teamB');
      setPhase('ready');
    } else {
      finish(() => setPhase('results'));
    }
  }, [teamMode, roundTeam, setCurrentTeam, finish]);

  // The round clock.
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    if (timeLeft <= 0) {
      endRound();
      return undefined;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, endRound]);

  useEffect(() => {
    if (phase === 'playing') inputRef.current?.focus();
  }, [phase, index]);

  const check = () => {
    if (!word) return;
    const guess = input.trim().toUpperCase().replace(/\s+/g, '');
    if (!guess) {
      setError('Type the word first.');
      return;
    }
    if (guess === word) {
      const key = roundTeam || 'solo';
      setSolved((s) => ({ ...s, [key]: s[key] + 1 }));
      if (roundTeam) setTeams((prev) => ({ ...prev, [roundTeam]: prev[roundTeam] + POINTS_PER_WORD }));
      setFlash({ kind: 'right', word });
      nextWord();
    } else {
      setError('Not that one. Keep trying, or skip.');
      setInput('');
    }
  };

  const skip = () => {
    setFlash({ kind: 'skip', word });
    nextWord();
    inputRef.current?.focus();
  };

  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Scrambled"
        accent="bg-emerald-600"
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro={
          teamMode
            ? `Each team gets ${ROUND_SECONDS} seconds to unscramble as many Bible books and names as it can. Team A goes first.`
            : `You have ${ROUND_SECONDS} seconds to unscramble as many Bible books and names as you can.`
        }
        rules={[
          'Type the word and press Enter.',
          `Each one you solve scores ${POINTS_PER_WORD} points.`,
          'Stuck? Skip it and the answer is shown.',
        ]}
        startLabel={teamMode ? 'Start with Team A' : 'Start the clock'}
        onStart={begin}
      />
    );
  }

  if (phase === 'results') {
    return (
      <ResultsScreen
        gameName="Scrambled"
        detail={teamMode ? `Team A solved ${solved.teamA}, Team B solved ${solved.teamB}` : null}
        photo="matthew-24"
        teamMode={teamMode}
        teams={teams}
        soloHeadline={`${solved.solo} solved`}
        soloLine={`${solved.solo * POINTS_PER_WORD} points in ${ROUND_SECONDS} seconds.`}
        onPlayAgain={begin}
        onExit={onBack}
      />
    );
  }

  const shell = (children, progress) => (
    <GameShell
      finishing={finishing}
      title="Scrambled"
      accent="bg-emerald-600"
      onExit={onBack}
      score={solved.solo * POINTS_PER_WORD}
      teamMode={teamMode}
      teams={teams}
      currentTeam={currentTeam}
      progress={progress}
    >
      <div className="container mx-auto px-4 py-10 md:py-16 w-full">{children}</div>
    </GameShell>
  );

  // Hand the screen to the next team before their clock starts.
  if (phase === 'ready') {
    const t = TEAM_STYLES[roundTeam];
    return shell(
      <div className="max-w-3xl">
        {roundTeam === 'teamB' && (
          <p className="text-lg text-white/85 mb-4">
            Time. Team A solved {solved.teamA} {solved.teamA === 1 ? 'word' : 'words'}.
          </p>
        )}
        <h1 className="font-display text-6xl md:text-8xl leading-none tracking-[-0.02em]">{t.name}, get ready</h1>
        <p className="mt-6 text-xl text-white/90 max-w-[44ch]">
          {ROUND_SECONDS} seconds to unscramble as many as you can. The clock starts when you press Start.
        </p>
        <DarkButton className="mt-10" onClick={() => startRound(roundTeam)} autoFocus>
          Start {t.name}’s round
        </DarkButton>
      </div>
    );
  }

  return shell(
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <TurnChip team={roundTeam} />
        <span className="text-base text-white/80">
          Solved this round: <span className="font-semibold text-white tabular-nums">{solved[roundTeam || 'solo']}</span>
        </span>
      </div>

      <TimerBar seconds={timeLeft} total={ROUND_SECONDS} />

      <h1 className="sr-only">Unscramble the word</h1>
      <div
        key={index}
        className="mt-10 flex flex-wrap gap-2 md:gap-3 stagger-in"
        aria-label={`Jumbled letters: ${jumbled.split('').join(' ')}`}
      >
        {jumbled.split('').map((ch, i) => (
          <span
            key={`${index}-${i}`}
            aria-hidden="true"
            className="w-11 h-14 md:w-16 md:h-20 flex items-center justify-center rounded-xl bg-emerald-600 text-3xl md:text-5xl font-bold"
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="mt-10 max-w-2xl">
        <GuessInput
          ref={inputRef}
          value={input}
          onChange={(v) => {
            setError('');
            setInput(v);
          }}
          onSubmit={check}
          label="Your answer"
          placeholder="Type the word"
          autoCapitalize="characters"
          error={error}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <DarkButton variant="secondary" onClick={skip}>
              Skip
            </DarkButton>
            <p className="text-lg text-white/85" aria-live="polite">
              {flash && (
                <span key={`${flash.kind}-${flash.word}`} className="inline-block animate-pop-in motion-reduce:animate-none">
                  {flash.kind === 'right' ? (
                    <>
                      <span className="font-semibold text-emerald-300">{flash.word}</span> is right. +{POINTS_PER_WORD}
                    </>
                  ) : (
                    <>
                      Skipped. It was <span className="font-semibold text-white">{flash.word}</span>.
                    </>
                  )}
                </span>
              )}
            </p>
          </div>
        </GuessInput>
      </div>
    </div>
  );
};

export default ScrambledChapters;
