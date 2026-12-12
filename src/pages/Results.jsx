import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useHeaderTone } from '../components/Layout/headerTone';

const LETTERS = ['A', 'B', 'C', 'D'];

// What the quiz leader sees when a participant sends their results link.
const Results = () => {
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  useHeaderTone('dark');

  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      try {
        const jsonString = decodeURIComponent(escape(atob(hash)));
        const resultsData = JSON.parse(jsonString);
        setResults(resultsData);
      } catch (err) {
        setError('Invalid results link');
      }
    } else {
      setError('No results data found');
    }
  }, []);

  if (error) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 md:py-16">
        <X className="w-6 h-6 text-red-700" aria-hidden="true" />
        <h1 className="mt-2 font-display text-3xl md:text-5xl leading-[1.1] text-ink">That link didn’t work</h1>
        <p role="alert" className="mt-2 text-base md:text-lg leading-relaxed text-slate-body">
          {error === 'No results data found'
            ? 'This link has no results in it. Ask the person to copy it again from their results screen and send the whole link.'
            : 'The results link looks incomplete. Ask the person to copy it again from their results screen and send the whole link.'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-[48px] items-center rounded-2xl bg-ink px-6 text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
        >
          Go home
        </Link>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8" aria-busy="true" aria-label="Loading results">
        <div className="animate-pulse motion-reduce:animate-none">
          <div className="h-8 bg-ink/10 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-ink/10 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const percentage = Math.round((results.score / results.total) * 100);

  return (
    <div>
      {/* Night band: the score is the one thing it says */}
      <section className="bg-night text-white">
        <div className="container mx-auto max-w-2xl px-4 pt-6 pb-12 md:pt-12 md:pb-16">
          <p className="text-sm text-white/80">
            {results.quizTitle} · {results.passage}
          </p>
          <h1 className="mt-2 font-display text-3xl md:text-5xl leading-[1.1] tracking-[-0.01em]">
            {results.userName}’s results
          </h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-7xl md:text-8xl leading-none">
              {results.score}/{results.total}
            </span>
            <span className="font-display text-2xl text-white/80">{percentage}%</span>
          </div>
        </div>
      </section>

      {/* Rising sheet */}
      <section className="relative -mt-6 rounded-t-[22px] bg-paper-tone pb-12">
        <div className="container mx-auto max-w-2xl px-4 pt-6">
          <h2 className="mb-2 text-sm font-semibold text-slate-body">
            Answers · {results.score} of {results.total} right
          </h2>
          <ul className="rounded-2xl bg-white">
            {results.answers.map((answer, index) => {
              const options = answer.activeOptions || answer.options;
              return (
                <li
                  key={index}
                  className="relative flex items-start gap-3 p-4 before:absolute before:top-0 before:left-[52px] before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden"
                >
                  <span className={`mt-0.5 shrink-0 ${answer.isCorrect ? 'text-green-700' : 'text-red-700'}`} aria-hidden="true">
                    {answer.isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-ink leading-snug">
                      {index + 1}. {answer.question}
                    </h3>
                    <p className={`mt-1 text-sm ${answer.isCorrect ? 'text-slate-body' : 'font-semibold text-red-700'}`}>
                      {answer.isCorrect ? `${options[answer.userAnswer]} · Correct` : 'Not quite'}
                    </p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {options.map((option, optIndex) => {
                        const right = optIndex === answer.correctAnswer;
                        const yours = optIndex === answer.userAnswer;
                        return (
                          <li key={optIndex} className={right ? 'font-semibold text-green-700' : yours ? 'font-semibold text-red-700' : 'text-slate-body'}>
                            {LETTERS[optIndex]}. {option}
                            {right && ' · Right answer'}
                            {yours && !right && ' · Your answer'}
                          </li>
                        );
                      })}
                    </ul>
                    {answer.explanation && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-body">
                        <span className="font-semibold text-ink">Why.</span> {answer.explanation}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex justify-center">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center rounded-btn text-base font-semibold text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Open BibleQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Results;
