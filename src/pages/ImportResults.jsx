import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Loader2 } from 'lucide-react';
import { useHeaderTone } from '../components/Layout/headerTone';
import { importResults, decodeResultsFromSharing } from '../utils/quizEncoder';

const ImportResults = () => {
  const [status, setStatus] = useState('processing');
  const [message, setMessage] = useState('');
  const [resultData, setResultData] = useState(null);
  useHeaderTone('dark');

  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      const resultsData = decodeResultsFromSharing(hash);
      
      if (resultsData && resultsData.quizId && resultsData.result) {
        setResultData(resultsData);
        
        const success = importResults(hash);
        if (success) {
          setStatus('success');
          setMessage(`${resultsData.result.userName}’s score is now in your results for this quiz.`);
        } else {
          setStatus('error');
          setMessage('We could not save these results. Open the link again to retry.');
        }
      } else {
        setStatus('error');
        setMessage('The results link looks incomplete. Ask the person to copy it again from their results screen and send the whole link.');
      }
    } else {
      setStatus('error');
      setMessage('This link has no results in it. Ask the person to copy it again from their results screen and send the whole link.');
    }
  }, []);

  const r = resultData?.result;
  const row = 'relative px-4 py-3 before:absolute before:top-0 before:left-4 before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden';

  return (
    <div className="container mx-auto max-w-xl px-4 pt-8 pb-12 md:pt-16">
      <div aria-live="polite">
        {status === 'success' ? (
          <Check className="w-6 h-6 text-green-700" aria-hidden="true" />
        ) : status === 'error' ? (
          <X className="w-6 h-6 text-red-700" aria-hidden="true" />
        ) : (
          <Loader2 className="w-6 h-6 text-brand-blue animate-spin motion-reduce:animate-none" aria-hidden="true" />
        )}
        <h1 className="mt-2 font-display text-3xl md:text-5xl leading-[1.1] tracking-[-0.01em] text-ink">
          {status === 'success' ? 'Results imported' : status === 'error' ? 'That link didn’t work' : 'Importing results…'}
        </h1>
        {message && <p className="mt-2 text-base md:text-lg leading-relaxed text-slate-body">{message}</p>}
      </div>

      {status === 'success' && r && (
        <>
          <h2 className="mt-6 mb-2 text-sm font-semibold text-slate-body">What was added</h2>
          <dl className="rounded-2xl bg-white">
            <div className={row}>
              <dt className="text-sm text-slate-body">Name</dt>
              <dd className="mt-0.5 text-base font-semibold text-ink">{r.userName}</dd>
            </div>
            <div className={row}>
              <dt className="text-sm text-slate-body">Score</dt>
              <dd className="mt-0.5 text-base font-semibold text-ink">
                {r.score} of {r.total} · {Math.round((r.score / r.total) * 100)}%
              </dd>
            </div>
            {r.quizTitle && (
              <div className={row}>
                <dt className="text-sm text-slate-body">Quiz</dt>
                <dd className="mt-0.5 text-base font-semibold text-ink">{r.quizTitle}</dd>
              </div>
            )}
          </dl>
        </>
      )}

      {status !== 'processing' && (
        <div className="mt-6 flex flex-col">
          <Link
            to="/create"
            className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-ink px-6 text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
          >
            Open the quiz creator
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-btn text-base font-medium text-slate-body hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            Go home
          </Link>
        </div>
      )}
    </div>
  );
};

export default ImportResults;
