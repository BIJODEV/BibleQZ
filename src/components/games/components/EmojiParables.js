import React, { useState, useEffect, useRef, useCallback } from 'react';
import { emojiParables } from '../../../data/games/emojiParablesData';
import { useFinishBeat } from '../../UI/motion';
import GameShell, { RevealPanel } from '../shared/GameShell';
import { LanguageChoice, SetupScreen, ResultsScreen, TimerBar, TurnChip, GuessInput, DarkButton } from '../shared/GameScreens';

const ROUNDS = 8;
const ROUND_SECONDS = 45;
const BASE_POINTS = 50;
const TIME_BONUS_PER_SECOND = 1.5;
const CLUE_COST = 10;
const SETUP_KEY = 'bibleq.emojiParables.setup';

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Lenient matching: the exact answer, a meaningful part of it, or enough of its key words.
const isRightAnswer = (guess, answer) => {
  const user = guess.trim().toLowerCase();
  const correct = answer.toLowerCase();
  if (!user) return false;
  const clean = (text) =>
    text
      .replace(/[^a-z0-9\s]/gi, '')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'of', 'in', 'on', 'to', 'a'].includes(w));
  const userWords = clean(user);
  const correctWords = clean(correct);
  const matches = userWords.filter((w) => correctWords.includes(w)).length;
  const ratio = correctWords.length ? matches / correctWords.length : 0;
  // Part of the answer only counts when it is a real piece of it, not a letter or two.
  const meaningfulPart = user.length >= 4 && correct.includes(user);
  return user === correct || user.includes(correct) || meaningfulPart || ratio >= 0.4;
};

const loadLanguage = () => {
  try {
    return window.localStorage.getItem(SETUP_KEY) === 'malayalam' ? 'malayalam' : 'english';
  } catch {
    return 'english';
  }
};

const EmojiParables = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const [phase, setPhase] = useState('setup'); // setup | playing | results
  const { finishing, finish } = useFinishBeat();
  const [language, setLanguage] = useState(loadLanguage);
  const [queue, setQueue] = useState([]);
  const [round, setRound] = useState(0);
  const [timer, setTimer] = useState(ROUND_SECONDS);
  const [cluesShown, setCluesShown] = useState(0);
  const [score, setScore] = useState(0);
  const [guess, setGuess] = useState('');
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState(null); // { kind: 'right' | 'reveal', points, team }
  const inputRef = useRef(null);
  const nextRef = useRef(null);

  const parables = emojiParables[language] || emojiParables.english;
  const isMalayalam = language === 'malayalam';
  const totalRounds = Math.min(ROUNDS, parables.length);
  const parable = queue[round];

  const start = () => {
    try {
      window.localStorage.setItem(SETUP_KEY, language);
    } catch {
      /* not remembered */
    }
    setQueue(shuffle(parables).slice(0, totalRounds));
    setRound(0);
    setTimer(ROUND_SECONDS);
    setCluesShown(0);
    setScore(0);
    setGuess('');
    setError('');
    setOutcome(null);
    if (teamMode) setCurrentTeam('teamA');
    setPhase('playing');
    window.scrollTo({ top: 0 });
  };

  const reveal = useCallback(() => {
    setOutcome({ kind: 'reveal', points: 0, team: teamMode ? currentTeam : null });
  }, [teamMode, currentTeam]);

  // The round clock; at zero the answer is shown.
  useEffect(() => {
    if (phase !== 'playing' || outcome || !parable) return undefined;
    if (timer <= 0) {
      reveal();
      return undefined;
    }
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, outcome, parable, timer, reveal]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (outcome) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [phase, outcome, round]);

  const submit = () => {
    if (!parable || outcome) return;
    if (!guess.trim()) {
      setError('Type the name of the story first.');
      return;
    }
    if (isRightAnswer(guess, parable.answer)) {
      const points = Math.round(BASE_POINTS + timer * TIME_BONUS_PER_SECOND - cluesShown * CLUE_COST);
      if (teamMode) setTeams((prev) => ({ ...prev, [currentTeam]: prev[currentTeam] + points }));
      else setScore((s) => s + points);
      setOutcome({ kind: 'right', points, team: teamMode ? currentTeam : null });
    } else {
      setError('Not quite. Try again, or take a clue.');
      setGuess('');
    }
  };

  const nextRound = () => {
    const next = round + 1;
    if (next >= queue.length) {
      finish(() => setPhase('results'));
      return;
    }
    if (teamMode) setCurrentTeam(currentTeam === 'teamA' ? 'teamB' : 'teamA');
    setRound(next);
    setTimer(ROUND_SECONDS);
    setCluesShown(0);
    setGuess('');
    setError('');
    setOutcome(null);
  };

  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Emoji Parables"
        accent="bg-rose-600"
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro="A parable or Bible story told only in emojis. Name it before the clock runs out."
        rules={[
          `${totalRounds} rounds of ${ROUND_SECONDS} seconds.`,
          `A right answer scores ${BASE_POINTS}, plus ${TIME_BONUS_PER_SECOND} for every second left.`,
          `Each clue you take costs ${CLUE_COST} points.`,
          teamMode ? 'Teams take turns, one round each. Team A starts.' : 'Close is good enough: the key words of the story count.',
        ]}
        startLabel={`Start · ${totalRounds} rounds`}
        onStart={start}
      >
        <LanguageChoice
          language={language}
          onChange={setLanguage}
          counts={{ english: emojiParables.english.length, malayalam: emojiParables.malayalam?.length || 0 }}
        />
      </SetupScreen>
    );
  }

  if (phase === 'results') {
    return (
      <ResultsScreen
        gameName="Emoji Parables"
        detail={`${queue.length} rounds · ${isMalayalam ? 'Malayalam' : 'English'}`}
        photo="matthew-4"
        teamMode={teamMode}
        teams={teams}
        soloHeadline={`${score} points`}
        soloLine={`From ${queue.length} rounds.`}
        onPlayAgain={start}
        onChangeSettings={() => setPhase('setup')}
        onExit={onBack}
      />
    );
  }

  if (!parable) return null;
  const lang = isMalayalam ? 'ml' : undefined;

  return (
    <GameShell
      finishing={finishing}
      focus={!!outcome}
      title="Emoji Parables"
      accent="bg-rose-600"
      onExit={onBack}
      progress={{ current: round + 1, total: queue.length }}
      score={score}
      teamMode={teamMode}
      teams={teams}
      currentTeam={currentTeam}
    >
      <div className="container mx-auto px-4 py-10 md:py-14 w-full">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <TurnChip team={teamMode ? currentTeam : null} />
            <span className="text-base text-white/80">Which story is this?</span>
          </div>

          {!outcome && <TimerBar seconds={timer} total={ROUND_SECONDS} />}

          <h1 className="sr-only">Name the story told in emojis</h1>
          <p key={round} className="mt-10 text-6xl md:text-8xl leading-tight tracking-[0.08em] break-words animate-rise-in motion-reduce:animate-none" style={{ animationDelay: '60ms' }} role="img" aria-label={`Emojis: ${parable.emojis}`}>
            {parable.emojis}
          </p>

          {cluesShown > 0 && !outcome && (
            <ol className="mt-8 space-y-2 text-xl text-white/90 list-decimal pl-6 marker:text-white/50" lang={lang}>
              {parable.clues.slice(0, cluesShown).map((c, i) => (
                <li key={i} className="animate-rise-in motion-reduce:animate-none">
                  {c}
                </li>
              ))}
            </ol>
          )}

          <div className="mt-10 max-w-2xl" aria-live="polite">
            {outcome ? (
              <RevealPanel className="p-6">
                <p className="text-xl md:text-2xl">
                  {outcome.kind === 'right' ? 'Right: ' : 'It was '}
                  <span className="font-bold text-rose-300" lang={lang}>
                    {parable.answer}
                  </span>
                  .
                  {outcome.kind === 'right' && (
                    <span className="text-white/85">
                      {' '}
                      +{outcome.points}
                      {outcome.team ? ` for ${outcome.team === 'teamA' ? 'Team A' : 'Team B'}` : ''}.
                    </span>
                  )}
                </p>
                {parable.reference && <p className="mt-2 text-lg text-white/85">{parable.reference}</p>}
                <DarkButton ref={nextRef} className="mt-5" onClick={nextRound}>
                  {round + 1 >= queue.length ? 'See results' : 'Next round'}
                </DarkButton>
              </RevealPanel>
            ) : (
              <GuessInput
                ref={inputRef}
                value={guess}
                onChange={(v) => {
                  setError('');
                  setGuess(v);
                }}
                onSubmit={submit}
                label="Your answer: which parable or Bible story is this?"
                placeholder="Name the story"
                submitLabel="Guess"
                lang={lang}
                error={error}
              >
                <div className="flex flex-wrap gap-3">
                  {cluesShown < parable.clues.length && (
                    <DarkButton variant="secondary" onClick={() => setCluesShown((n) => n + 1)}>
                      A clue (−{CLUE_COST})
                    </DarkButton>
                  )}
                  <DarkButton variant="link" onClick={reveal}>
                    Give up and reveal
                  </DarkButton>
                </div>
              </GuessInput>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
};

export default EmojiParables;
