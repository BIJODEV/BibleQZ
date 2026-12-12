import React, { useState, useEffect } from 'react';
import { Download, ChevronDown } from 'lucide-react';
import { listenToQuizResults } from '../../utils/firebaseQuiz';
import { getStoredQuizResults, clearQuizResults } from '../../utils/quizEncoder';
import { useToast } from '../../contexts/ToastContext';

const QuizResultsDashboard = ({ quizId, quizTitle, isFirebase = false }) => {
  const { toast } = useToast();
  const [results, setResults] = useState([]);
  const [showExport, setShowExport] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!quizId) return;

    if (isFirebase) {
      const unsubscribe = listenToQuizResults(quizId, (firebaseResults) => {
        setResults(firebaseResults || []);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      loadResults();
      const interval = setInterval(loadResults, 10000);
      return () => clearInterval(interval);
    }
  }, [quizId, isFirebase]);

  const loadResults = () => {
    const storedResults = getStoredQuizResults(quizId);
    setResults(storedResults);
    setLoading(false);
  };

  const handleClearResults = () => {
    if (isFirebase) return;
    clearQuizResults(quizId);
    setResults([]);
    setConfirmClear(false);
    toast.success('Local results cleared.');
  };
  
  const exportToCSV = () => {
    if (results.length === 0) return;
    const headers = ['Name', 'Score', 'Total', 'Percentage', 'Date', 'Time Taken'];
    const csvContent = [
      headers.join(','),
      ...results.map(result => [
        `"${result.userName.replace('"', '""')}"`,
        result.score,
        result.total,
        ((result.score / result.total) * 100).toFixed(1) + '%',
        new Date(result.timestamp).toLocaleDateString(),
        result.timeTaken ? `${result.timeTaken}s` : 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibleq-results-${quizTitle.replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bibleq-results-${quizTitle.replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getAverageScore = () => {
    if (results.length === 0) return 0;
    const total = results.reduce((sum, result) => sum + result.score, 0);
    return (total / results.length).toFixed(1);
  };

  const getScoreDistribution = () => {
    const distribution = { excellent: 0, good: 0, average: 0, poor: 0 };
    results.forEach(result => {
      const percentage = (result.score / result.total) * 100;
      if (percentage >= 90) distribution.excellent++;
      else if (percentage >= 70) distribution.good++;
      else if (percentage >= 50) distribution.average++;
      else distribution.poor++;
    });
    return distribution;
  };

  const distribution = getScoreDistribution();

  // Best score first; a faster time wins a tie; people with no time go last.
  const ranked = [...results].sort((a, b) => {
    const diff = b.score / b.total - a.score / a.total;
    if (diff !== 0) return diff;
    return (a.timeTaken ?? Infinity) - (b.timeTaken ?? Infinity);
  });

  const linkBtn =
    'inline-flex min-h-[44px] items-center gap-1 rounded-btn text-base font-semibold text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';
  const stats = [
    { value: results.length, label: 'took the quiz' },
    { value: getAverageScore(), label: 'average score' },
    { value: distribution.excellent, label: 'scored 90% or more' },
    { value: distribution.poor, label: 'scored under 50%' },
  ];
  const rowCls =
    'relative flex min-h-[48px] w-full items-center justify-between gap-3 px-4 text-left text-base text-ink before:absolute before:top-0 before:left-4 before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden disabled:text-ink/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue';
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="sr-only">{isFirebase ? 'Live results' : 'Quiz results'}</h2>

      {/* One quiet status line, with the actions as text */}
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="flex items-center gap-2 text-sm text-slate-body" role="status">
          {isFirebase ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
              {loading ? 'Connecting…' : 'Live · updates as people finish'}
            </>
          ) : (
            !loading && 'Refreshes every 10 seconds'
          )}
        </p>
        <div className="flex items-center gap-4">
          {!isFirebase && (
            <button type="button" onClick={loadResults} className={linkBtn}>
              Refresh
            </button>
          )}
          <button type="button" onClick={() => setShowExport(!showExport)} aria-expanded={showExport} className={linkBtn}>
            Export
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ease-in-out ${showExport ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {showExport && (
        <div className="animate-rise-in motion-reduce:animate-none">
          <h3 className="mt-4 mb-2 text-sm font-semibold text-slate-body">Export results</h3>
          <div className="rounded-2xl bg-white">
            <button type="button" onClick={exportToCSV} disabled={results.length === 0} className={rowCls}>
              Download as CSV (opens in Excel)
              <Download className="w-4 h-4 text-slate-body" aria-hidden="true" />
            </button>
            <button type="button" onClick={exportToJSON} disabled={results.length === 0} className={rowCls}>
              Download as JSON
              <Download className="w-4 h-4 text-slate-body" aria-hidden="true" />
            </button>
          </div>
          {results.length === 0 && <p className="mt-2 text-sm text-slate-body">Nothing to export yet.</p>}
        </div>
      )}

      {!loading && results.length > 0 && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-y-4 rounded-2xl bg-white p-4 md:grid-cols-4 md:p-6">
            {stats.map((st) => (
              <div key={st.label}>
                <dd className="font-heading text-3xl font-bold leading-none text-ink">{st.value}</dd>
                <dt className="mt-1 text-sm text-slate-body">{st.label}</dt>
              </div>
            ))}
          </dl>

          <h3 className="mt-6 mb-2 text-sm font-semibold text-slate-body">Ranked by score</h3>

          {/* Phone: one ranked list */}
          <ol className="rounded-2xl bg-white md:hidden">
            {ranked.map((r, i) => {
              const pct = Math.round((r.score / r.total) * 100);
              return (
                <li
                  key={r.id || i}
                  className="relative flex min-h-[56px] items-center gap-3 px-4 py-3 before:absolute before:top-0 before:left-11 before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden"
                >
                  <span className="w-5 text-sm font-bold text-slate-body">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold text-ink">{r.userName}</span>
                    <span className="block text-sm text-slate-body">
                      {fmtDate(r.timestamp)}
                      {r.timeTaken ? ` · ${r.timeTaken}s` : ''}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-base font-bold text-ink">
                      {r.score}/{r.total}
                    </span>
                    <span className="block text-sm text-slate-body">{pct}%</span>
                  </span>
                </li>
              );
            })}
          </ol>

          {/* Tablet and up: a table, with horizontal lines only */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-base">
              <thead>
                <tr className="text-left text-sm text-slate-body">
                  <th className="py-3 pr-4 font-medium">#</th>
                  <th className="py-3 pr-4 font-medium">Name</th>
                  <th className="py-3 pr-4 font-medium">Score</th>
                  <th className="py-3 pr-4 font-medium">%</th>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map((r, i) => (
                  <tr key={r.id || i} className="border-t border-ink/[0.07]">
                    <td className="py-3 pr-4 text-slate-body">{i + 1}</td>
                    <td className="py-3 pr-4 font-semibold text-ink">{r.userName}</td>
                    <td className="py-3 pr-4 font-semibold text-ink">
                      {r.score}/{r.total}
                    </td>
                    <td className="py-3 pr-4 text-ink">{Math.round((r.score / r.total) * 100)}%</td>
                    <td className="py-3 pr-4 text-slate-body">{fmtDate(r.timestamp)}</td>
                    <td className="py-3 text-slate-body">{r.timeTaken ? `${r.timeTaken}s` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!loading && results.length === 0 && (
        <div className="mt-8 max-w-prose">
          <p className="text-xl font-semibold text-ink">{isFirebase ? 'Waiting for the first answer' : 'No results yet'}</p>
          <p className="mt-2 text-base leading-relaxed text-slate-body">
            {isFirebase
              ? 'Share the quiz link with your group. Each person appears here the moment they finish.'
              : 'Share the quiz link and import their results.'}
          </p>
        </div>
      )}

      {!isFirebase && results.length > 0 && (
        <div className="mt-8">
          {confirmClear ? (
            <div className="flex items-center gap-4">
              <button type="button" onClick={handleClearResults} className="inline-flex min-h-[44px] items-center rounded-btn text-base font-semibold text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
                Yes, clear all results
              </button>
              <button type="button" onClick={() => setConfirmClear(false)} className="inline-flex min-h-[44px] items-center rounded-btn text-base font-medium text-slate-body">
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="inline-flex min-h-[44px] items-center rounded-btn text-base font-medium text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
              Clear results
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizResultsDashboard;
