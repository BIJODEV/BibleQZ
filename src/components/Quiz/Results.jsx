import React, { useState, useEffect } from 'react';

import { Link } from 'react-router-dom';
import { Trophy, Award, ThumbsUp, Star, Check, X, ChevronDown } from 'lucide-react';
import { encodeResultsForSharing } from '../../utils/quizEncoder';
import { useToast } from '../../contexts/ToastContext';
import Button from '../UI/Button';
import { useHeaderTone } from '../Layout/headerTone';
import { AnimatedNumber } from '../games/shared/ScoreFlight';

const LETTERS = ['A', 'B', 'C', 'D'];

const Results = ({ quiz, answers, userName, startTime, onRetake }) => {
  const { toast } = useToast();
  // The page opens on a night band, so the header takes the night look too.
  useHeaderTone('dark');
  // Questions answered wrongly open first; the rest stay one line until tapped.
  const [open, setOpen] = useState(
    () => new Set(quiz.questions.map((q, i) => i).filter((i) => answers[i] !== quiz.questions[i].correctAnswer))
  );
  const toggle = (i) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  const [score, setScore] = useState(0);
  const [resultsLink, setResultsLink] = useState('');
  const [copied, setCopied] = useState(false);

  // Calculate score
  useEffect(() => {
    let correct = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    setScore(correct);
  }, [quiz, answers]);

  // Generate results link
  useEffect(() => {
    const timeTaken = startTime ? Math.floor((Date.now() - startTime) / 1000) : null;

    const result = {
      userName,
      score,
      total: quiz.questions.length,
      quizTitle: quiz.title,
      passage: quiz.passage,
      timestamp: new Date().toISOString(),
      timeTaken,
      answers: answers.map((answer, index) => ({
        question: quiz.questions[index].question,
        userAnswer: answer,
        correctAnswer: quiz.questions[index].correctAnswer,
        isCorrect: answer === quiz.questions[index].correctAnswer,
        options: quiz.questions[index].options,
        activeOptions: quiz.questions[index].options.slice(0, quiz.questions[index].numberOfOptions || quiz.questions[index].options.length),
        explanation: quiz.questions[index].explanation
      }))
    };

    const encodedResults = encodeResultsForSharing(quiz.id, result);
    if (encodedResults) {
      setResultsLink(`${window.location.origin}/import-results#${encodedResults}`);
    }
  }, [quiz, answers, userName, startTime, score]);

  const copyResultsLink = async () => {
    if (!resultsLink) return;
    try {
      await navigator.clipboard.writeText(resultsLink);
      // The button confirms in place; no toast repeating it.
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (err) {
      toast.error('Could not copy results link.');
    }
  };

  const percentage = (score / quiz.questions.length) * 100;
  
  let FeedbackIcon = Star;
  let message = '';

  if (percentage >= 90) {
    message = 'Excellent! You have great knowledge of this passage!';
    FeedbackIcon = Trophy;
  } else if (percentage >= 70) {
    message = 'Great job! You understand this passage well.';
    FeedbackIcon = Award;
  } else if (percentage >= 50) {
    message = 'Good effort! Keep meditating on God\'s Word.';
    FeedbackIcon = ThumbsUp;
  } else {
    message = 'Keep studying! The Word of God is rich and deep.';
    FeedbackIcon = Star;
  }

  return (
    <div style={{ marginInline: 'calc(50% - 50vw)' }} className="-mt-8 md:-mt-12">
      {/* Night band: the score is the one thing it says */}
      <section className="bg-night text-white">
        <div className="container mx-auto max-w-2xl px-4 pt-6 pb-12 md:pt-12 md:pb-16">
          <p className="text-sm text-white/80">
            {quiz.title} · {quiz.passage}
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-5xl leading-[1.1] tracking-[-0.01em] animate-rise-in motion-reduce:animate-none">
            Great job, {userName}.
          </h1>
          <div className="mt-4 flex items-baseline gap-3 animate-mask-up motion-reduce:animate-none" style={{ animationDelay: '120ms' }}>
            <span className="font-display text-7xl md:text-8xl leading-none">
              <AnimatedNumber value={score} from={0} delayUp={450} duration={700} />/{quiz.questions.length}
            </span>
            <span className="font-display text-2xl text-white/80">
              <AnimatedNumber value={Math.round(percentage)} from={0} delayUp={450} duration={700} />%
            </span>
          </div>
          <p className="mt-2 flex items-center gap-2 text-base text-white/90">
            <FeedbackIcon className="w-5 h-5 shrink-0" aria-hidden="true" />
            {message}
          </p>
        </div>
      </section>

      {/* Rising sheet */}
      <section className="relative -mt-6 rounded-t-[22px] bg-paper-tone pb-12">
        <div className="container mx-auto max-w-2xl px-4 pt-6">
          <Button variant="primary" onClick={onRetake || (() => window.location.reload())} className="w-full min-h-[48px] text-base">
            Retake the quiz
          </Button>
          <div className="mt-1 flex flex-col items-center">
            {resultsLink && (
              <button
                type="button"
                onClick={copyResultsLink}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-btn text-base font-semibold text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                {copied && <Check className="w-4 h-4 animate-pop-in motion-reduce:animate-none" aria-hidden="true" />}
                <span aria-live="polite">{copied ? 'Link copied' : 'Copy my results link'}</span>
              </button>
            )}
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center rounded-btn text-base font-medium text-slate-body hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Back to home
            </Link>
          </div>

          <h2 className="mt-6 mb-2 text-sm font-semibold text-slate-body">
            Your answers · {score} of {quiz.questions.length} right
          </h2>
          <ul className="rounded-2xl bg-white stagger-in">
            {quiz.questions.map((question, index) => {
              const userAnswer = answers[index];
              const isCorrect = userAnswer === question.correctAnswer;
              const isOpen = open.has(index);
              const panelId = `answer-${index}`;
              const options = question.options.slice(0, question.numberOfOptions || question.options.length);
              return (
                <li
                  key={index}
                  className="relative before:absolute before:top-0 before:left-[52px] before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex w-full items-start gap-3 rounded-2xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                  >
                    <span className={`mt-0.5 shrink-0 ${isCorrect ? 'text-green-700' : 'text-red-700'}`} aria-hidden="true">
                      {isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    </span>
                    <span className="flex-1">
                      <span className="block text-base font-semibold text-ink leading-snug">
                        {index + 1}. {question.question}
                      </span>
                      <span className={`mt-1 block text-sm ${isCorrect ? 'text-slate-body' : 'font-semibold text-red-700'}`}>
                        {isCorrect ? `${options[userAnswer]} · Correct` : 'Not quite'}
                      </span>
                    </span>
                    <ChevronDown
                      className={`mt-1 w-4 h-4 shrink-0 text-slate-body transition-transform duration-200 ease-in-out ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div id={panelId} className="animate-rise-in motion-reduce:animate-none pb-4 pl-[52px] pr-4">
                      <ul className="space-y-1 text-sm">
                        {options.map((option, optIndex) => {
                          const right = optIndex === question.correctAnswer;
                          const yours = optIndex === userAnswer;
                          return (
                            <li key={optIndex} className={right ? 'font-semibold text-green-700' : yours ? 'font-semibold text-red-700' : 'text-slate-body'}>
                              {LETTERS[optIndex]}. {option}
                              {right && ' · Right answer'}
                              {yours && !right && ' · Your answer'}
                            </li>
                          );
                        })}
                      </ul>
                      {question.explanation && (
                        <p className="mt-3 text-sm leading-relaxed text-slate-body">
                          <span className="font-semibold text-ink">Why.</span> {question.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Results;
