import React, { useState, useEffect, useCallback, useRef } from 'react';
import { bibleQuestions as generalEnglishQuestions } from '../../../data/games/BibleQuizData';
import { bibleQuestions as malayalamQuestions } from '../../../data/games/BibleQuizDataMalayalam';
import { oldTestamentQuestions } from '../../../data/games/OldTestamentData';
import { newTestamentData as newTestamentQuestions } from '../../../data/games/NewTestamentData';
import { useToast } from '../../../contexts/ToastContext';
import { useFinishBeat } from '../../UI/motion';
import GameShell, { OptionButton, RevealPanel } from '../shared/GameShell';
import { ChoiceGroup, Choice, LanguageChoice, SetupScreen, ResultsScreen, TurnChip } from '../shared/GameScreens';

const QUESTION_OPTIONS = [6, 12, 18, 24, 30, 36];
const POINTS_PER_TEAM_ANSWER = 20;
const SETUP_KEY = 'bibleq.bibleQuiz.setup';
const LETTERS = ['A', 'B', 'C', 'D'];

const booksOf = (questions) =>
  [...new Set(questions.map((q) => q.book).filter(Boolean))]
    .sort()
    .map((name) => ({ name, count: questions.filter((q) => q.book === name).length }));

const OLD_BOOKS = booksOf(oldTestamentQuestions);
const NEW_BOOKS = booksOf(newTestamentQuestions);

const QUIZ_TYPES = [
  { id: 'general', name: 'Whole Bible', detail: `${generalEnglishQuestions.length} mixed questions` },
  { id: 'old', name: 'Old Testament', detail: `${oldTestamentQuestions.length} questions · ${OLD_BOOKS.length} books` },
  { id: 'new', name: 'New Testament', detail: `${newTestamentQuestions.length} questions · ${NEW_BOOKS.length} books` },
];

const loadSetup = () => {
  const fallback = { language: 'english', quizType: 'general', selectedBook: '', questionCount: 12 };
  try {
    const saved = JSON.parse(window.localStorage.getItem(SETUP_KEY) || 'null');
    if (!saved) return fallback;
    return {
      language: saved.language === 'malayalam' ? 'malayalam' : 'english',
      quizType: ['general', 'old', 'new'].includes(saved.quizType) ? saved.quizType : 'general',
      selectedBook: typeof saved.selectedBook === 'string' ? saved.selectedBook : '',
      questionCount: QUESTION_OPTIONS.includes(saved.questionCount) ? saved.questionCount : 12,
    };
  } catch {
    return fallback;
  }
};

const questionTeam = (index) => ((index + 1) % 2 === 1 ? 'teamA' : 'teamB');

const BibleQuiz = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const { toast } = useToast();
  const initial = useRef(loadSetup()).current;
  const [phase, setPhase] = useState('setup'); // setup | playing | results
  const { finishing, finish } = useFinishBeat();
  const [language, setLanguage] = useState(initial.language);
  const [quizType, setQuizType] = useState(initial.quizType);
  const [selectedBook, setSelectedBook] = useState(initial.selectedBook);
  const [questionCount, setQuestionCount] = useState(initial.questionCount);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const nextRef = useRef(null);
  const answersRef = useRef(null);

  const books = quizType === 'old' ? OLD_BOOKS : quizType === 'new' ? NEW_BOOKS : [];
  const isMalayalam = language === 'malayalam';

  const getQuestionSet = useCallback(() => {
    if (language === 'malayalam') return malayalamQuestions;
    switch (quizType) {
      case 'old':
        return selectedBook ? oldTestamentQuestions.filter((q) => q.book === selectedBook) : oldTestamentQuestions;
      case 'new':
        return selectedBook ? newTestamentQuestions.filter((q) => q.book === selectedBook) : newTestamentQuestions;
      default:
        return generalEnglishQuestions;
    }
  }, [language, quizType, selectedBook]);

  const available = getQuestionSet().length;

  const startQuiz = () => {
    const questions = getQuestionSet();
    if (questions.length === 0) {
      toast.warning('No questions available with the current selection. Please adjust your choices.');
      return;
    }
    const count = Math.min(questionCount, questions.length);
    if (questions.length < questionCount) {
      toast.info(`Only ${questions.length} questions available — playing ${count}.`);
    }
    try {
      window.localStorage.setItem(SETUP_KEY, JSON.stringify({ language, quizType, selectedBook, questionCount }));
    } catch {
      /* storage unavailable: setup simply isn't remembered */
    }
    setSelectedQuestions([...questions].sort(() => Math.random() - 0.5).slice(0, count));
    setCurrentQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    if (teamMode) setCurrentTeam('teamA');
    setPhase('playing');
    window.scrollTo({ top: 0 });
  };

  const current = selectedQuestions[currentQuestionIndex];
  const answered = selectedAnswer !== null;
  const isLast = currentQuestionIndex >= selectedQuestions.length - 1;
  const turnTeam = teamMode ? questionTeam(currentQuestionIndex) : null;

  const handleAnswer = useCallback(
    (optionIndex) => {
      if (selectedAnswer !== null || !current) return;
      setSelectedAnswer(optionIndex);
      if (optionIndex === current.correct) {
        if (teamMode) {
          const team = questionTeam(currentQuestionIndex);
          setTeams((prev) => ({ ...prev, [team]: prev[team] + POINTS_PER_TEAM_ANSWER }));
        } else {
          setScore((s) => s + 1);
        }
      }
    },
    [selectedAnswer, current, teamMode, currentQuestionIndex, setTeams]
  );

  const nextQuestion = useCallback(() => {
    if (!isLast) {
      setSelectedAnswer(null);
      const next = currentQuestionIndex + 1;
      setCurrentQuestionIndex(next);
      if (teamMode) setCurrentTeam(questionTeam(next));
    } else {
      finish(() => setPhase('results'));
    }
  }, [isLast, currentQuestionIndex, teamMode, setCurrentTeam, finish]);

  // Move focus to "Next" after answering, so Enter / Space continues.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  // Keys 1–4 or A–D answer; Enter or → moves on (unless a button already has focus).
  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!answered && current) {
        const k = e.key.toLowerCase();
        const idx = ['1', '2', '3', '4'].indexOf(k) !== -1 ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k);
        if (idx >= 0 && idx < current.options.length) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (answered && (e.key === 'ArrowRight' || (e.key === 'Enter' && e.target.tagName !== 'BUTTON'))) {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, answered, current, handleAnswer, nextQuestion]);

  /* ---------- Setup: every choice on one screen ---------- */
  if (phase === 'setup') {
    return (
      <SetupScreen
        title="Bible Quiz"
        accent="bg-brand-blue"
        onExit={onBack}
        teamMode={teamMode}
        teams={teams}
        currentTeam={currentTeam}
        intro={
          teamMode
            ? `Teams take turns: Team A answers the odd questions, Team B the even ones. Each right answer scores ${POINTS_PER_TEAM_ANSWER} points.`
            : 'Four options per question, and an explanation after every answer.'
        }
        startLabel={`Start · ${Math.min(questionCount, available)} questions`}
        onStart={startQuiz}
      >
        <LanguageChoice language={language} onChange={setLanguage} />

        {isMalayalam ? (
          <p className="mt-10 text-base text-ink/80">Malayalam has {malayalamQuestions.length} questions on the whole Bible.</p>
        ) : (
          <ChoiceGroup label="Questions from" layout="rows">
            {QUIZ_TYPES.map((t) => (
              <Choice
                key={t.id}
                wide
                selected={quizType === t.id}
                onClick={() => {
                  setQuizType(t.id);
                  setSelectedBook('');
                }}
              >
                <span className="flex items-center justify-between gap-3 md:block">
                  <span className="block text-base md:text-lg font-semibold">{t.name}</span>
                  <span className={`block text-[13px] md:text-sm ${quizType === t.id ? 'text-white/85' : 'text-ink/70'}`}>{t.detail}</span>
                </span>
              </Choice>
            ))}
          </ChoiceGroup>
        )}

        {!isMalayalam && books.length > 0 && (
          <div className="mt-6 md:mt-8">
            <label htmlFor="quiz-book" className="text-[13px] font-semibold text-ink/75 md:text-lg md:text-ink">
              Book
            </label>
            <select
              id="quiz-book"
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              className="mt-2 md:mt-3 block w-full sm:w-80 min-h-[48px] rounded-2xl bg-white px-4 text-base text-ink border-0 focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              <option value="">
                All books ({quizType === 'old' ? oldTestamentQuestions.length : newTestamentQuestions.length} questions)
              </option>
              {books.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.count} questions)
                </option>
              ))}
            </select>
          </div>
        )}

        <ChoiceGroup label="How many questions" layout="grid" hint={`${available} available with these choices.`}>
          {QUESTION_OPTIONS.map((n) => (
            <Choice key={n} selected={questionCount === n} onClick={() => setQuestionCount(n)}>
              <span className="text-lg font-semibold tabular-nums">{n}</span>
            </Choice>
          ))}
        </ChoiceGroup>
      </SetupScreen>
    );
  }

  /* ---------- Results ---------- */
  if (phase === 'results') {
    const total = selectedQuestions.length;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const verdict =
      pct === 100 ? 'Every one right.' : pct >= 75 ? 'Well studied.' : pct >= 50 ? 'A good round.' : 'Keep reading, and try again.';
    return (
      <ResultsScreen
        gameName="Bible Quiz"
        detail={isMalayalam ? 'Malayalam' : 'English'}
        photo="psalm-121"
        teamMode={teamMode}
        teams={teams}
        soloHeadline={`${score} out of ${total}`}
        soloLine={verdict}
        onPlayAgain={startQuiz}
        onChangeSettings={() => setPhase('setup')}
        onExit={onBack}
      />
    );
  }

  /* ---------- Playing ---------- */
  if (!current) return null;
  const rightAnswer = current.options[current.correct];
  const gotIt = answered && selectedAnswer === current.correct;

  return (
    <GameShell
      finishing={finishing}
      focus={answered}
      title="Bible Quiz"
      accent="bg-brand-blue"
      onExit={onBack}
      progress={{ current: currentQuestionIndex + 1, total: selectedQuestions.length }}
      score={score}
      teamMode={teamMode}
      teams={teams}
      currentTeam={currentTeam}
    >
      <div className="container mx-auto px-4 py-10 md:py-16 w-full">
        {/* Each question arrives as a unit, then its parts: the question, then the answers 50ms apart. */}
        <div key={currentQuestionIndex} className="max-w-4xl animate-stage-in motion-reduce:animate-none">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <TurnChip team={turnTeam} />
            {current.book && <span className="text-base text-white/75">{current.book}</span>}
          </div>

          <h1
            lang={isMalayalam ? 'ml' : undefined}
            style={{ animationDelay: '60ms' }}
            className={`animate-rise-in motion-reduce:animate-none ${
              isMalayalam
                ? 'font-semibold text-[clamp(1.5rem,1rem+1.6vw,2.5rem)] leading-snug'
                : 'font-display text-[clamp(2rem,1.2rem+2.4vw,3.5rem)] leading-[1.1] tracking-[-0.01em] [text-wrap:balance]'
            }`}
          >
            {current.question}
          </h1>

          <div
            className="mt-8 md:mt-10 grid gap-3 md:grid-cols-2 stagger-in"
            style={{ '--stagger-base': '120ms' }}
            role="group"
            aria-label="Answers"
            ref={answersRef}
          >
            {current.options.map((option, i) => {
              let state = 'idle';
              if (answered) {
                if (i === current.correct) state = 'correct';
                else if (i === selectedAnswer) state = 'wrong';
                else state = 'dimmed';
              }
              return (
                <OptionButton
                  key={i}
                  letter={LETTERS[i]}
                  state={state}
                  disabled={answered}
                  onClick={() => handleAnswer(i)}
                  lang={isMalayalam ? 'ml' : undefined}
                >
                  {option}
                </OptionButton>
              );
            })}
          </div>

          <div className="mt-6 min-h-[2rem]" aria-live="polite">
            {answered ? (
              <RevealPanel className="p-5 md:p-6" getFrom={() => answersRef.current?.children[selectedAnswer]}>
                <p className="text-xl font-semibold">
                  {gotIt ? 'Correct.' : <>Not quite. It’s <span lang={isMalayalam ? 'ml' : undefined}>{rightAnswer}</span>.</>}
                  {teamMode && gotIt && (
                    <span className="font-normal text-white/85">
                      {' '}
                      +{POINTS_PER_TEAM_ANSWER} for {turnTeam === 'teamA' ? 'Team A' : 'Team B'}.
                    </span>
                  )}
                </p>
                {current.explanation && (
                  <p className="mt-2 text-lg leading-relaxed text-white/90" lang={isMalayalam ? 'ml' : undefined}>
                    {current.explanation}
                  </p>
                )}
                <button
                  ref={nextRef}
                  type="button"
                  onClick={nextQuestion}
                  className="mt-5 min-h-[52px] rounded-2xl bg-white px-8 text-lg font-semibold text-night hover:bg-white/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night"
                >
                  {isLast ? 'See results' : 'Next question'}
                </button>
              </RevealPanel>
            ) : (
              <p className="text-base text-white/70">
                Tap an answer<span className="hidden md:inline">, or press 1–4</span>.
              </p>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
};

export default BibleQuiz;
