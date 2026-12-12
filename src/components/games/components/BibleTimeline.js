import React, { useState, useEffect, useRef, useCallback } from 'react';
import { bibleTimelineEvents } from '../../../data/games/bibleTimelineData';
import { useFinishBeat } from '../../UI/motion';
import GameShell from '../shared/GameShell';
import OrderList, { shuffleAway } from '../shared/OrderList';
import { LanguageChoice, SetupScreen, ResultsScreen, TimerBar, TurnChip, DarkButton } from '../shared/GameScreens';

const ROUNDS = 5;
const ROUND_SECONDS = 90;
const EVENTS_PER_ROUND = 5;
const BASE_POINTS = 30;
const TIME_BONUS_PER_SECOND = 1.5;
const DATES_COST = 25;
const SETUP_KEY = 'bibleq.timeline.setup';
const ACCENT = 'bg-indigo-600';

const loadLanguage = () => {
  try {
    return window.localStorage.getItem(SETUP_KEY) === 'malayalam' ? 'malayalam' : 'english';
  } catch {
    return 'english';
  }
};

const eventsFor = (language) =>
  language === 'malayalam' && bibleTimelineEvents.malayalam?.length ? bibleTimelineEvents.malayalam : bibleTimelineEvents.english;

// Five events nobody has seen yet this game, in a random mix; the answer is their order by id.
const pickEvents = (all, usedIds) => {
  const fresh = all.filter((e) => !usedIds.includes(e.id));
  const pool = fresh.length >= EVENTS_PER_ROUND ? fresh : all;
  const picked = shuffleAway(pool).slice(0, EVENTS_PER_ROUND);
  return picked.sort((a, b) => a.id - b.id);
};

const BibleTimeline = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const [phase, setPhase] = useState('setup'); // setup | playing | results
  const { finishing, finish } = useFinishBeat();
  const [language, setLanguage] = useState(loadLanguage);
  const [round, setRound] = useState(0);
  const [usedIds, setUsedIds] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [order, setOrder] = useState([]);
  const [timer, setTimer] = useState(ROUND_SECONDS);
  const [datesShown, setDatesShown] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [outcome, setOutcome] = useState(null); // { kind: 'right' | 'timeout' | 'reveal', points, team, placed }
  const nextRef = useRef(null);

  const isMalayalam = language === 'malayalam';

  const dealRound = (used) => {
    const events = pickEvents(eventsFor(language), used);
    setUsedIds([...used, ...events.map((e) => e.id)]);
    setAnswer(events);
    setOrder(shuffleAway(events));
    setTimer(ROUND_SECONDS);
    setDatesShown(false);
    setFeedback('');
    setOutcome(null);
  };

  const start = () => {
    try {
      window.localStorage.setItem(SETUP_KEY, language);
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
    const inPlace = order.filter((e, i) => e.id === answer[i].id).length;
    if (inPlace === answer.length) {
      const points = Math.round(BASE_POINTS + timer * TIME_BONUS_PER_SECOND - (datesShown ? DATES_COST : 0));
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
    dealRound(usedIds);
  };

  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Timeline"
        accent={ACCENT}
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro={`${EVENTS_PER_ROUND} events from Creation to the early church, shuffled. Put them in the order they happened, earliest first.`}
        rules={[
          `${ROUNDS} rounds of ${ROUND_SECONDS} seconds.`,
          `The right order scores ${BASE_POINTS}, plus ${TIME_BONUS_PER_SECOND} for every second left.`,
          `Stuck? Show the dates for ${DATES_COST} points.`,
          teamMode ? 'Teams take turns, one round each. Team A starts.' : 'Tap two events to swap them, use the arrows, or drag.',
        ]}
        startLabel={`Start · ${ROUNDS} rounds`}
        onStart={start}
      >
        <LanguageChoice
          language={language}
          onChange={setLanguage}
          counts={{
            english: `${bibleTimelineEvents.english.length} events`,
            malayalam: `${bibleTimelineEvents.malayalam?.length || 0} events`,
          }}
        />
      </SetupScreen>
    );
  }

  if (phase === 'results') {
    return (
      <ResultsScreen
        gameName="Timeline"
        detail={`${ROUNDS} rounds · ${isMalayalam ? 'Malayalam' : 'English'}`}
        photo="luke-22"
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
  const label = (e) => e.event;
  const key = (e) => e.id;

  return (
    <GameShell
      finishing={finishing}
      focus={!!outcome}
      title="Timeline"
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
            <span className="text-base text-white/80">Earliest first</span>
          </div>

          {!outcome && <TimerBar seconds={timer} total={ROUND_SECONDS} />}

          <h1 className="mt-4 md:mt-8 font-display text-2xl md:text-5xl leading-tight tracking-[-0.01em]">
            {outcome ? 'The order they happened' : 'Put these events in the order they happened'}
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
                  'Time’s up. Here’s the order.'
                ) : (
                  'Here’s the order.'
                )}
              </p>
            )}
          </div>

          {outcome ? (
            <OrderList
              key={`answer-${round}`}
              items={answer}
              getKey={key}
              getLabel={label}
              renderDetail={(e) => (
                <span lang="en">
                  {e.approximateDate} · {e.reference}
                </span>
              )}
              lang={lang}
              marks={outcome.kind === 'right' ? undefined : answer.map((e, i) => outcome.placed[i]?.id === e.id)}
            />
          ) : (
            <OrderList
              key={`play-${round}`}
              items={order}
              getKey={key}
              getLabel={label}
              renderDetail={datesShown ? (e) => <span lang="en">About {e.approximateDate}</span> : undefined}
              onChange={(next) => {
                setOrder(next);
                setFeedback('');
              }}
              accent={ACCENT}
              lang={lang}
            />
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
                  <DarkButton onClick={check} className="max-md:flex-1">Check order</DarkButton>
                  {!datesShown && (
                    <DarkButton variant="secondary" onClick={() => setDatesShown(true)}>
                      <span className="max-md:hidden">Show dates</span>
                      <span className="md:hidden">Dates</span> (−{DATES_COST})
                    </DarkButton>
                  )}
                  <DarkButton variant="link" onClick={() => endRound('reveal')} className="max-md:hidden">
                    Give up and show the order
                  </DarkButton>
                </div>
                <p className="mt-5 max-md:hidden text-base text-white/75">Tap two events to swap them, use the arrows, or drag an event into place.</p>
              </>
            )}
          </div>
          {!outcome && (
            <div className="py-3 md:hidden">
              <DarkButton variant="link" onClick={() => endRound('reveal')} className="!px-0">
                Give up and show the order
              </DarkButton>
              <p className="mt-2 text-base text-white/75">Tap two events to swap them, use the arrows, or drag an event into place.</p>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
};

export default BibleTimeline;
