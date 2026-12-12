import React, { useState, useEffect, useRef, useCallback } from 'react';
import { bibleBooks, bibleBooksMalayalam } from '../../../data/games/bibleBooksData';
import { useFinishBeat } from '../../UI/motion';
import GameShell from '../shared/GameShell';
import OrderList, { shuffleAway } from '../shared/OrderList';
import { ChoiceGroup, Choice, LanguageChoice, SetupScreen, ResultsScreen, TimerBar, TurnChip, DarkButton } from '../shared/GameScreens';

const ROUNDS = 5;
const ROUND_SECONDS = 60;
const BOOKS_PER_ROUND = 6;
const BASE_POINTS = 20;
const SETUP_KEY = 'bibleq.bookOrder.setup';
const ACCENT = 'bg-purple-600';

const TESTAMENTS = {
  oldTestament: { name: 'Old Testament', books: 39 },
  newTestament: { name: 'New Testament', books: 27 },
};

const loadSetup = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SETUP_KEY)) || {};
    return {
      language: saved.language === 'malayalam' ? 'malayalam' : 'english',
      testament: saved.testament === 'newTestament' ? 'newTestament' : 'oldTestament',
    };
  } catch {
    return { language: 'english', testament: 'oldTestament' };
  }
};

// Six books that sit together in the Bible, a different run each round.
const pickRun = (books, usedStarts) => {
  const starts = [];
  for (let s = 0; s <= books.length - BOOKS_PER_ROUND; s++) if (!usedStarts.includes(s)) starts.push(s);
  const start = starts[Math.floor(Math.random() * starts.length)];
  return { start, run: books.slice(start, start + BOOKS_PER_ROUND) };
};

const BibleBookOrder = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const [phase, setPhase] = useState('setup'); // setup | playing | results
  const { finishing, finish } = useFinishBeat();
  const [setup, setSetup] = useState(loadSetup);
  const [round, setRound] = useState(0);
  const [usedStarts, setUsedStarts] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [order, setOrder] = useState([]);
  const [timer, setTimer] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [outcome, setOutcome] = useState(null); // { kind: 'right' | 'timeout' | 'reveal', points, team, placed }
  const nextRef = useRef(null);

  const { language, testament } = setup;
  const isMalayalam = language === 'malayalam';
  const books = (isMalayalam ? bibleBooksMalayalam : bibleBooks)[testament];

  const dealRound = (used) => {
    const { start, run } = pickRun(books, used);
    setUsedStarts([...used, start]);
    setAnswer(run);
    setOrder(shuffleAway(run));
    setTimer(ROUND_SECONDS);
    setFeedback('');
    setOutcome(null);
  };

  const start = () => {
    try {
      window.localStorage.setItem(SETUP_KEY, JSON.stringify(setup));
    } catch {
      /* not remembered */
    }
    setRound(0);
    setScore(0);
    if (teamMode) setCurrentTeam('teamA');
    dealRound([]);
    setPhase('playing');
    window.scrollTo({ top: 0 });
  };

  const endRound = useCallback(
    (kind) => setOutcome({ kind, points: 0, team: teamMode ? currentTeam : null, placed: order }),
    [teamMode, currentTeam, order]
  );

  // The round clock; at zero the right order is shown.
  useEffect(() => {
    if (phase !== 'playing' || outcome || !answer.length) return undefined;
    if (timer <= 0) {
      endRound('timeout');
      return undefined;
    }
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, outcome, answer, timer, endRound]);

  useEffect(() => {
    if (phase === 'playing' && outcome) nextRef.current?.focus();
  }, [phase, outcome]);

  const check = () => {
    if (outcome) return;
    const inPlace = order.filter((b, i) => b === answer[i]).length;
    if (inPlace === answer.length) {
      const points = BASE_POINTS + timer;
      if (teamMode) setTeams((prev) => ({ ...prev, [currentTeam]: prev[currentTeam] + points }));
      else setScore((s) => s + points);
      setOutcome({ kind: 'right', points, team: teamMode ? currentTeam : null, placed: order });
    } else {
      setFeedback(
        inPlace === 0
          ? 'None are in the right place yet. Keep going.'
          : `${inPlace} of ${answer.length} ${inPlace === 1 ? 'is' : 'are'} in the right place. Keep going.`
      );
    }
  };

  const nextRound = () => {
    if (round + 1 >= ROUNDS) {
      finish(() => setPhase('results'));
      return;
    }
    if (teamMode) setCurrentTeam(currentTeam === 'teamA' ? 'teamB' : 'teamA');
    setRound(round + 1);
    dealRound(usedStarts);
  };

  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Book Order"
        accent={ACCENT}
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro={`${BOOKS_PER_ROUND} books that sit side by side in the Bible, shuffled. Put them back in the order they appear.`}
        rules={[
          `${ROUNDS} rounds of ${ROUND_SECONDS} seconds.`,
          `The right order scores ${BASE_POINTS}, plus 1 for every second left.`,
          'Check as often as you like: you’ll hear how many are already in place.',
          teamMode ? 'Teams take turns, one round each. Team A starts.' : 'Tap two books to swap them, use the arrows, or drag.',
        ]}
        startLabel={`Start · ${ROUNDS} rounds`}
        onStart={start}
      >
        <ChoiceGroup label="Which books?">
          {Object.entries(TESTAMENTS).map(([key, t]) => (
            <Choice key={key} selected={testament === key} onClick={() => setSetup((s) => ({ ...s, testament: key }))}>
              {t.name}
              <span className="ml-2 text-sm opacity-80">{t.books} books</span>
            </Choice>
          ))}
        </ChoiceGroup>
        <LanguageChoice language={language} onChange={(l) => setSetup((s) => ({ ...s, language: l }))} />
      </SetupScreen>
    );
  }

  if (phase === 'results') {
    return (
      <ResultsScreen
        gameName="Book Order"
        detail={`${TESTAMENTS[testament].name} · ${isMalayalam ? 'Malayalam' : 'English'}`}
        photo="psalm-23"
        teamMode={teamMode}
        teams={teams}
        soloHeadline={`${score} points`}
        soloLine={`From ${ROUNDS} rounds.`}
        onPlayAgain={start}
        onChangeSettings={() => setPhase('setup')}
        onExit={onBack}
      />
    );
  }

  if (!answer.length) return null;
  const lang = isMalayalam ? 'ml' : undefined;
  const teamName = outcome?.team === 'teamA' ? 'Team A' : 'Team B';

  return (
    <GameShell
      finishing={finishing}
      focus={!!outcome}
      title="Book Order"
      accent={ACCENT}
      onExit={onBack}
      progress={{ current: round + 1, total: ROUNDS }}
      score={score}
      teamMode={teamMode}
      teams={teams}
      currentTeam={currentTeam}
    >
      <div className="container mx-auto px-4 pt-4 md:py-14 w-full">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-3 md:mb-6">
            <TurnChip team={teamMode ? currentTeam : null} />
            <span className="text-base text-white/80">{TESTAMENTS[testament].name}</span>
          </div>

          {!outcome && <TimerBar seconds={timer} total={ROUND_SECONDS} />}

          <h1 className="mt-4 md:mt-8 font-display text-2xl md:text-5xl leading-tight tracking-[-0.01em]">
            {outcome ? 'The order in the Bible' : 'Put these books in Bible order'}
          </h1>

          <div className="mt-3 md:mt-6" aria-live="polite">
            {outcome && (
              <p className="mb-5 text-xl md:text-2xl">
                {outcome.kind === 'right' ? (
                  <>
                    Right order.{' '}
                    <span className="text-white/85">
                      +{outcome.points}
                      {outcome.team ? ` for ${teamName}` : ''}.
                    </span>
                  </>
                ) : outcome.kind === 'timeout' ? (
                  'Time’s up. Here’s where they go.'
                ) : (
                  'Here’s where they go.'
                )}
              </p>
            )}
          </div>

          {outcome ? (
            <OrderList
              key={`answer-${round}`}
              items={answer}
              getKey={(b) => b}
              getLabel={(b) => b}
              lang={lang}
              marks={outcome.kind === 'right' ? undefined : answer.map((b, i) => outcome.placed[i] === b)}
            />
          ) : (
            <OrderList key={`play-${round}`} items={order} getKey={(b) => b} getLabel={(b) => b} onChange={(next) => { setOrder(next); setFeedback(''); }} accent={ACCENT} lang={lang} />
          )}

          <div className="sticky bottom-0 z-20 -mx-4 mt-4 bg-night px-4 py-3 shadow-[0_-12px_24px_-12px_rgb(0_0_0/0.6)] md:static md:mx-0 md:mt-8 md:bg-transparent md:p-0 md:shadow-none">
            {outcome ? (
              <DarkButton ref={nextRef} onClick={nextRound} className="max-md:w-full">
                {round + 1 >= ROUNDS ? 'See results' : 'Next round'}
              </DarkButton>
            ) : (
              <>
                <div className="md:min-h-[2rem] md:mb-3" aria-live="assertive">
                  {feedback && (
                    <p key={feedback} className="max-md:mb-2 text-base md:text-lg font-medium text-amber-200 animate-rise-in motion-reduce:animate-none">
                      {feedback}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <DarkButton onClick={check} className="max-md:flex-1">
                    Check order
                  </DarkButton>
                  <DarkButton variant="link" onClick={() => endRound('reveal')} className="max-md:hidden">
                    Give up and show the order
                  </DarkButton>
                </div>
                <p className="mt-5 max-md:hidden text-base text-white/75">Tap two books to swap them, use the arrows, or drag a book into place.</p>
              </>
            )}
          </div>
          {!outcome && (
            <div className="py-3 md:hidden">
              <DarkButton variant="link" onClick={() => endRound('reveal')} className="!px-0">
                Give up and show the order
              </DarkButton>
              <p className="mt-2 text-base text-white/75">Tap two books to swap them, use the arrows, or drag a book into place.</p>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
};

export default BibleBookOrder;
