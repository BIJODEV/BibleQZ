import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';
import { getUserQuizzesWithResults, getQuizResultsFromFirestore } from '../../utils/firebaseQuiz';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

const QuizHistory = ({ onSelectQuiz, onClose }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [quizHistory, setQuizHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'results'
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    loadQuizHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadQuizHistory = async () => {
    if (user) {
      const history = await getUserQuizzesWithResults(user.uid);
      setQuizHistory(history);
    }
    setLoading(false);
  };

  const formatDay = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const formatWhen = (d) =>
    new Date(d).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const formatTime = (s) => (s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`);

  const viewResults = async (quiz) => {
    setSelectedQuiz(quiz);
    setViewMode('results');
  };

  const closeResults = () => {
    setSelectedQuiz(null);
    setViewMode('list');
  };

  const refreshResults = async () => {
    if (selectedQuiz) {
      const updatedResults = await getQuizResultsFromFirestore(selectedQuiz.id);
      setSelectedQuiz(prev => ({
        ...prev,
        results: updatedResults?.results || [],
        totalParticipants: updatedResults?.totalParticipants || 0
      }));
    }
  };

  const linkBtn =
    'inline-flex min-h-[44px] items-center gap-2 rounded-btn text-base font-semibold text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-4" aria-busy="true" aria-label="Loading your quizzes">
        <div className="animate-pulse motion-reduce:animate-none space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <div className="h-4 bg-ink/10 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-ink/10 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // One quiz's results
  if (viewMode === 'results' && selectedQuiz) {
    const rows = [...selectedQuiz.results].sort((a, b) => {
      const diff = b.score / b.total - a.score / a.total;
      if (diff !== 0) return diff;
      return (a.timeTaken ?? Infinity) - (b.timeTaken ?? Infinity);
    });
    const average = rows.length
      ? Math.round((rows.reduce((acc, r) => acc + r.score / r.total, 0) / rows.length) * 100)
      : 0;
    const top = rows.filter((r) => r.score / r.total >= 0.9).length;
    const stats = [
      { value: selectedQuiz.totalParticipants || rows.length, label: 'took it' },
      { value: `${average}%`, label: 'average' },
      { value: top, label: 'scored 90%+' },
    ];

    return (
      <div className="w-full max-w-4xl mx-auto">
        <button type="button" onClick={closeResults} className={linkBtn}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Your quizzes
        </button>
        <h3 className="mt-2 text-xl font-semibold text-ink">{selectedQuiz.title}</h3>
        <p className="mt-1 text-sm text-slate-body">
          {selectedQuiz.passage}
          {selectedQuiz.lastUpdated && ` · last answer ${formatWhen(selectedQuiz.lastUpdated)}`}
        </p>

        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white p-4 md:p-6">
          {stats.map((st) => (
            <div key={st.label}>
              <dd className="font-heading text-2xl md:text-3xl font-bold leading-none text-ink">{st.value}</dd>
              <dt className="mt-1 text-sm text-slate-body">{st.label}</dt>
            </div>
          ))}
        </dl>

        {rows.length === 0 ? (
          <div className="mt-8 max-w-prose">
            <p className="text-xl font-semibold text-ink">No results yet</p>
            <p className="mt-2 text-base leading-relaxed text-slate-body">
              Results appear here as people finish the quiz.
            </p>
          </div>
        ) : (
          <>
            <h4 className="mt-6 mb-2 text-sm font-semibold text-slate-body">Ranked by score</h4>
            <ol className="rounded-2xl bg-white">
              {rows.map((r, i) => (
                <li
                  key={r.id || i}
                  className="relative flex min-h-[56px] items-center gap-3 px-4 py-3 before:absolute before:top-0 before:left-11 before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden"
                >
                  <span className="w-5 text-sm font-bold text-slate-body">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-semibold text-ink">{r.userName}</span>
                    <span className="block text-sm text-slate-body">
                      {formatDay(r.timestamp)}
                      {r.timeTaken ? ` · ${formatTime(r.timeTaken)}` : ''}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-base font-bold text-ink">
                      {r.score}/{r.total}
                    </span>
                    <span className="block text-sm text-slate-body">{Math.round((r.score / r.total) * 100)}%</span>
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}
        <button type="button" onClick={refreshResults} className={`${linkBtn} mt-4`}>
          Refresh results
        </button>
      </div>
    );
  }

  // The list
  if (quizHistory.length === 0) {
    return (
      <div className="max-w-prose">
        <p className="text-xl font-semibold text-ink">No quizzes yet</p>
        <p className="mt-2 text-base leading-relaxed text-slate-body">
          Quizzes you share appear here, with their results.
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="mt-6 inline-flex min-h-[48px] items-center rounded-2xl bg-ink px-6 text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
          >
            Write your first quiz
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="mb-2 text-sm font-semibold text-slate-body">
        {quizHistory.length} {quizHistory.length === 1 ? 'quiz' : 'quizzes'} · newest first
      </h3>
      <ul className="rounded-2xl bg-white">
        {quizHistory.map((quiz) => {
          const open = openId === quiz.id;
          const took = quiz.results?.length || 0;
          const panelId = `quiz-actions-${quiz.id}`;
          return (
            <li
              key={quiz.id}
              className="relative before:absolute before:top-0 before:left-4 before:right-0 before:h-px before:bg-ink/[0.07] first:before:hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(open ? null : quiz.id)}
                aria-expanded={open}
                aria-controls={panelId}
                className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-ink max-md:line-clamp-2 md:truncate">{quiz.title}</span>
                  <span className="block text-sm text-slate-body">
                    {quiz.passage} · {quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'} · {took} took it
                  </span>
                  <span className="block text-xs text-slate-body">{formatDay(quiz.createdAt)}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-slate-body transition-transform duration-200 ease-in-out ${open ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {open && (
                <div id={panelId} className="animate-rise-in motion-reduce:animate-none px-4 pb-3">
                  <button
                    type="button"
                    onClick={() => viewResults(quiz)}
                    disabled={took === 0}
                    className="w-full min-h-[48px] rounded-2xl bg-ink text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    {took === 0 ? 'Nobody has taken this yet' : `See results (${took})`}
                  </button>
                  <div className="mt-1 flex flex-col items-start">
                    <button type="button" onClick={() => onSelectQuiz(quiz)} className={linkBtn}>
                      Use again as a new draft
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(quiz.shareLink);
                          setCopiedId(quiz.id);
                          setTimeout(() => setCopiedId((id) => (id === quiz.id ? null : id)), 1400);
                        } catch (err) {
                          toast.error('Could not copy link. Please copy it manually.');
                        }
                      }}
                      className={linkBtn}
                    >
                      {copiedId === quiz.id && <Check className="w-4 h-4 text-emerald-700 animate-pop-in motion-reduce:animate-none" aria-hidden="true" />}
                      <span aria-live="polite">{copiedId === quiz.id ? 'Link copied' : 'Copy share link'}</span>
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default QuizHistory;
