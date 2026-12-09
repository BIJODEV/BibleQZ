import React, { useState, useEffect, useRef, useCallback } from 'react';
import { bibleCharacters as englishCharacters } from '../../../data/games/WhoAmIData';
import { bibleCharacters as malayalamCharacters } from '../../../data/games/WhoAmIDataMalayalam';
import { useFinishBeat } from '../../UI/motion';
import GameShell, { RevealPanel } from '../shared/GameShell';
import {
  ChoiceGroup,
  Choice,
  LanguageChoice,
  SetupScreen,
  ResultsScreen,
  TimerBar,
  TurnChip,
  GuessInput,
  DarkButton,
} from '../shared/GameScreens';

const CLUE_SECONDS = 20;
const POINTS_PER_CLUE = 10;
const SETUP_KEY = 'bibleq.whoAmI.setup';

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const normalise = (s) => s.trim().replace(/\s+/g, ' ').toUpperCase();

const loadSetup = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SETUP_KEY) || 'null');
    return {
      language: saved?.language === 'malayalam' ? 'malayalam' : 'english',
      count: [4, 8, 'all'].includes(saved?.count) ? saved.count : 4,
    };
  } catch {
    return { language: 'english', count: 4 };
  }
};

const WhoAmIGame = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const initial = useRef(loadSetup()).current;
  const [phase, setPhase] = useState('setup'); // setup | playing | results
  const { finishing, finish } = useFinishBeat();
  const [language, setLanguage] = useState(initial.language);
  const [count, setCount] = useState(initial.count);
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [clueIndex, setClueIndex] = useState(0);
  const [timer, setTimer] = useState(CLUE_SECONDS);
  const [score, setScore] = useState(0);
  const [guess, setGuess] = useState('');
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState(null); // { kind: 'right' | 'reveal', points, team, fact }
  const inputRef = useRef(null);
  const nextRef = useRef(null);

  const characters = language === 'malayalam' ? malayalamCharacters : englishCharacters;
  const total = count === 'all' ? characters.length : Math.min(count, characters.length);
  const isMalayalam = language === 'malayalam';
  const character = queue[index];
  const worth = character ? (character.clues.length - clueIndex) * POINTS_PER_CLUE : 0;

  const start = () => {
    try {
      window.localStorage.setItem(SETUP_KEY, JSON.stringify({ language, count }));
    } catch {
      /* not remembered */
    }
    setQueue(shuffle(characters).slice(0, total));
    setIndex(0);
    setClueIndex(0);
    setTimer(CLUE_SECONDS);
    setScore(0);
    setGuess('');
    setError('');
    setOutcome(null);
    if (teamMode) setCurrentTeam('teamA');
    setPhase('playing');
    window.scrollTo({ top: 0 });
  };

  const reveal = useCallback(
    (kind, points = 0) => {
      if (!character) return;
      const facts = character.funFacts || [];
      setOutcome({
        kind,
        points,
        team: teamMode ? currentTeam : null,
        fact: facts.length ? facts[Math.floor(Math.random() * facts.length)] : null,
      });
    },
    [character, teamMode, currentTeam]
  );

  const nextClue = useCallback(() => {
    if (!character) return;
    if (clueIndex < character.clues.length - 1) {
      setClueIndex((c) => c + 1);
      setTimer(CLUE_SECONDS);
      setError('');
    } else {
      reveal('reveal');
    }
  }, [character, clueIndex, reveal]);

  // A new clue every CLUE_SECONDS; after the last clue, the answer is shown.
  useEffect(() => {
    if (phase !== 'playing' || outcome || !character) return undefined;
    if (timer <= 0) {
      nextClue();
      return undefined;
    }
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, outcome, character, timer, nextClue]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (outcome) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [phase, outcome, index]);

  const submitGuess = () => {
    if (!character || outcome) return;
    if (!guess.trim()) {
      setError('Type a name first.');
      return;
    }
    if (normalise(guess) === normalise(character.name)) {
      if (teamMode) setTeams((prev) => ({ ...prev, [currentTeam]: prev[currentTeam] + worth }));
      else setScore((s) => s + worth);
      reveal('right', worth);
    } else {
      setError('Not quite. Guess again, or take another clue.');
      setGuess('');
    }
  };

  const nextCharacter = () => {
    const played = index + 1;
    if (played >= queue.length) {
      finish(() => setPhase('results'));
      return;
    }
    if (teamMode) setCurrentTeam(currentTeam === 'teamA' ? 'teamB' : 'teamA');
    setIndex(played);
    setClueIndex(0);
    setTimer(CLUE_SECONDS);
    setGuess('');
    setError('');
    setOutcome(null);
  };

  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Who Am I?"
        accent="bg-amber-500"
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro="A Bible character describes themselves one clue at a time. Name them in as few clues as you can."
        rules={[
          `A new clue appears every ${CLUE_SECONDS} seconds, or sooner if you ask for it.`,
          `Right on the first clue scores ${englishCharacters[0].clues.length * POINTS_PER_CLUE}; each extra clue is worth ${POINTS_PER_CLUE} less.`,
          teamMode ? 'Teams take turns, one character each. Team A starts.' : 'Give up at any time to see the answer.',
        ]}
        startLabel={`Start · ${total} characters`}
        onStart={start}
      >
        <LanguageChoice
          language={language}
          onChange={setLanguage}
          counts={{ english: englishCharacters.length, malayalam: malayalamCharacters.length }}
        />
        <ChoiceGroup label="How many characters">
          {[4, 8, 'all'].map((n) => (
            <Choice key={n} selected={count === n} onClick={() => setCount(n)}>
              <span className="text-lg font-semibold">{n === 'all' ? `All ${characters.length}` : n}</span>
            </Choice>
          ))}
        </ChoiceGroup>
      </SetupScreen>
    );
  }

  if (phase === 'results') {
    return (
      <ResultsScreen
        gameName="Who Am I?"
        detail={`${queue.length} characters · ${isMalayalam ? 'Malayalam' : 'English'}`}
        photo="matthew-3"
        teamMode={teamMode}
        teams={teams}
        soloHeadline={`${score} points`}
        soloLine={`From ${queue.length} characters.`}
        onPlayAgain={start}
        onChangeSettings={() => setPhase('setup')}
        onExit={onBack}
      />
    );
  }

  if (!character) return null;
  const lang = isMalayalam ? 'ml' : undefined;
  const clueClass = isMalayalam ? 'font-semibold leading-snug' : 'font-display leading-[1.15] tracking-[-0.01em]';

  return (
    <GameShell
      finishing={finishing}
      focus={!!outcome}
      title="Who Am I?"
      accent="bg-amber-500"
      onExit={onBack}
      progress={{ current: index + 1, total: queue.length }}
      score={score}
      teamMode={teamMode}
      teams={teams}
      currentTeam={currentTeam}
    >
      <div className="container mx-auto px-4 py-10 md:py-14 w-full">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <TurnChip team={teamMode ? currentTeam : null} />
            <span className="text-base text-white/80">
              Clue {clueIndex + 1} of {character.clues.length}
              {!outcome && (
                <>
                  {' '}
                  · worth <span className="font-semibold text-white tabular-nums">{worth}</span> points now
                </>
              )}
            </span>
          </div>

          {!outcome && (
            <TimerBar
              seconds={timer}
              total={CLUE_SECONDS}
              label={clueIndex < character.clues.length - 1 ? 'Next clue in' : 'Answer in'}
            />
          )}

          <h1 className="sr-only">Who am I?</h1>
          <ol key={index} className="mt-8 space-y-4" lang={lang}>
            {character.clues.slice(0, clueIndex + 1).map((clue, i) => {
              const latest = i === clueIndex;
              return (
                <li
                  key={i}
                  className={`${clueClass} animate-rise-in motion-reduce:animate-none transition-[color,font-size] duration-300 ease-out ${
                    latest ? 'text-[clamp(1.75rem,1.1rem+2vw,3rem)] text-white' : 'text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] text-white/60'
                  }`}
                >
                  {clue}
                </li>
              );
            })}
          </ol>

          <div className="mt-10 max-w-2xl" aria-live="polite">
            {outcome ? (
              <RevealPanel className="p-6">
                <p className="text-xl md:text-2xl">
                  {outcome.kind === 'right' ? 'Right, it’s ' : 'It was '}
                  <span className="font-bold text-amber-300" lang={lang}>
                    {character.name}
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
                {outcome.fact && (
                  <p className="mt-3 text-lg leading-relaxed text-white/90" lang={lang}>
                    {outcome.fact}
                  </p>
                )}
                <DarkButton ref={nextRef} className="mt-5" onClick={nextCharacter}>
                  {index + 1 >= queue.length ? 'See results' : 'Next character'}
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
                onSubmit={submitGuess}
                label="Your guess: which Bible character is this?"
                placeholder="Type a name"
                submitLabel="Guess"
                lang={lang}
                error={error}
              >
                <div className="flex flex-wrap gap-3">
                  {clueIndex < character.clues.length - 1 && (
                    <DarkButton variant="secondary" onClick={nextClue}>
                      Another clue
                    </DarkButton>
                  )}
                  <DarkButton variant="link" onClick={() => reveal('reveal')}>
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

export default WhoAmIGame;
