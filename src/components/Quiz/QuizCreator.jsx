import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Copy, Check, Circle, CheckCircle2, ArrowRight } from 'lucide-react';
import { createQuizInFirestore, saveQuizToUserHistory } from '../../utils/firebaseQuiz';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Input from '../UI/Input';
import QuestionCard from './QuestionCard';
import QuizResultsDashboard from './QuizResultsDashboard';
import QuizHistory from './QuizHistory';
import { useSlidingIndicator, EXIT_MS, prefersReducedMotion } from '../UI/motion';
import MorphIcon from '../UI/MorphIcon';
import Reveal from '../UI/Reveal';
import { useHideChrome } from '../Layout/headerTone';

// How long a success holds before the button settles back: long enough to feel, short enough not to wait on.
const CONFIRM_HOLD_MS = 1400;

// Question limits
const MAX_QUESTIONS = 35;
const WARNING_THRESHOLD = 30;

const TABS = [
  { id: 'create', label: 'Write the quiz', short: 'Write' },
  { id: 'results', label: 'Live results', short: 'Live results' },
  { id: 'history', label: 'Your quizzes', short: 'Your quizzes' },
];

const createEmptyQuestion = () => ({
  id: Date.now() + Math.random(),
  question: '',
  options: ['', '', '', ''],
  correctAnswer: null, // the author must choose; never default to A
  explanation: '',
  numberOfOptions: 4,
});

const isQuestionComplete = (q) =>
  q.question.trim() !== '' &&
  q.correctAnswer !== null &&
  q.correctAnswer !== undefined &&
  q.options.slice(0, q.numberOfOptions).every((o) => o.trim() !== '');

const primaryButton =
  'min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-6 text-base font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:opacity-60';
const panel = 'bg-white rounded-2xl p-4 sm:p-6';
const fieldLabel = 'block text-sm font-semibold text-ink mb-1';

const QuizCreator = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [quiz, setQuiz] = useState({
    title: '',
    passage: '',
    description: '',
    questions: [createEmptyQuestion()],
  });

  const [shareLink, setShareLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [announce, setAnnounce] = useState('');
  const saveButtonRef = useRef(null);
  const barButtonRef = useRef(null);
  const holdTimers = useRef({});
  useEffect(() => {
    const timers = holdTimers.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);
  const hold = (name, set) => {
    set(true);
    clearTimeout(holdTimers.current[name]);
    holdTimers.current[name] = setTimeout(() => set(false), CONFIRM_HOLD_MS);
  };
  const [validationError, setValidationError] = useState('');
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    initialTab === 'history' || initialTab === 'results' ? initialTab : 'create'
  );
  // The editor has its own bottom bar on phones, so the main one steps aside.
  useHideChrome({ nav: activeTab === 'create' });
  const [creatingQuiz, setCreatingQuiz] = useState(false);
  // The fixed Create bar covers the foot of the page on phones; leave room so nothing hides under it.
  useEffect(() => {
    if (activeTab !== 'create') return undefined;
    document.body.classList.add('pb-28', 'lg:pb-0');
    return () => document.body.classList.remove('pb-28', 'lg:pb-0');
  }, [activeTab]);
  const tabs = useSlidingIndicator(activeTab);
  // Questions added in this visit rise in; a removed one shrinks away before it leaves the list.
  const [addedIds, setAddedIds] = useState(() => new Set());
  const [leavingIds, setLeavingIds] = useState(() => new Set());

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'history' || tabParam === 'results' || tabParam === 'create') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'create') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  const addQuestion = () => {
    if (quiz.questions.length >= MAX_QUESTIONS) {
      toast.warning(`Maximum ${MAX_QUESTIONS} questions allowed per quiz.`);
      return;
    }

    if (quiz.questions.length === WARNING_THRESHOLD - 1) {
      toast.info(`Tip: Shorter quizzes (under ${WARNING_THRESHOLD} questions) keep group participation higher.`);
    }

    const fresh = createEmptyQuestion();
    setAddedIds((prev) => new Set(prev).add(fresh.id));
    setQuiz((prev) => ({
      ...prev,
      questions: [...prev.questions, fresh],
    }));
  };

  const updateQuestion = (questionId, updates) => {
    setValidationError('');
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === questionId ? { ...q, ...updates } : q)),
    }));
  };

  const removeQuestion = (questionId) => {
    if (quiz.questions.length - leavingIds.size <= 1 || leavingIds.has(questionId)) return;
    const drop = () => {
      setQuiz((prev) => ({
        ...prev,
        questions: prev.questions.filter((q) => q.id !== questionId),
      }));
      setLeavingIds((prev) => {
        const next = new Set(prev);
        next.delete(questionId);
        return next;
      });
    };
    if (prefersReducedMotion()) {
      drop();
      return;
    }
    setLeavingIds((prev) => new Set(prev).add(questionId));
    setTimeout(drop, EXIT_MS);
  };

  const updateOption = (questionId, optionIndex, value) => {
    setValidationError('');
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId
          ? { ...q, options: q.options.map((opt, idx) => (idx === optionIndex ? value : opt)) }
          : q
      ),
    }));
  };

  const updateNumberOfOptions = (questionId, newNumberOfOptions) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => {
        if (q.id !== questionId) return q;
        const currentOptions = [...q.options];
        const newOptions =
          newNumberOfOptions > currentOptions.length
            ? [...currentOptions, ...Array(newNumberOfOptions - currentOptions.length).fill('')]
            : currentOptions.slice(0, newNumberOfOptions);
        const newCorrectAnswer = q.correctAnswer !== null && q.correctAnswer >= newNumberOfOptions ? null : q.correctAnswer;
        return { ...q, numberOfOptions: newNumberOfOptions, options: newOptions, correctAnswer: newCorrectAnswer };
      }),
    }));
  };

  const validateQuiz = () => {
    // Shown beside the share button, where the person is looking.
    const fail = (msg) => {
      setValidationError(msg);
      return false;
    };

    if (!quiz.title.trim()) return fail('Please enter a quiz title.');
    if (!quiz.passage.trim()) return fail('Please enter a Bible passage.');

    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions[i];
      if (!q.question.trim()) return fail(`Please enter the question text for Question ${i + 1}.`);
      for (let j = 0; j < q.numberOfOptions; j++) {
        if (!q.options[j].trim()) return fail(`Please fill in all ${q.numberOfOptions} options for Question ${i + 1}.`);
      }
      if (q.correctAnswer === null || q.correctAnswer === undefined) {
        return fail(`Choose the right answer for Question ${i + 1}.`);
      }
    }

    setValidationError('');
    return true;
  };

  const handleSelectQuizFromHistory = (quizFromHistory) => {
    setQuiz({
      title: `${quizFromHistory.title} (Copy)`,
      passage: quizFromHistory.passage,
      description: quizFromHistory.description || '',
      questions: quizFromHistory.questions.map((q) => ({
        ...q,
        id: Date.now() + Math.random(),
        numberOfOptions: q.numberOfOptions || q.options.length,
      })),
    });
    setShareLink('');
    setValidationError('');
    switchTab('create');
    toast.success(`Loaded "${quizFromHistory.title}" as a new draft.`);
  };

  const generateShareLink = async () => {
    if (!validateQuiz()) return;

    setCreatingQuiz(true);

    const quizId = quiz.id || `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    const quizData = {
      ...quiz,
      id: quizId,
      createdAt: new Date().toISOString(),
      version: '1.0',
    };

    const success = await createQuizInFirestore(quizData);
    const link = `${window.location.origin}/quiz?quizId=${quizData.id}`;

    if (success && user) {
      await saveQuizToUserHistory(user.uid, {
        id: quizData.id,
        title: quizData.title,
        passage: quizData.passage,
        description: quizData.description,
        questions: quizData.questions,
        createdAt: quizData.createdAt,
        shareLink: link,
      });
    }

    if (success) {
      const firstTime = !shareLink;
      setShareLink(link);
      setQuiz(quizData);
      // The button itself confirms (it turns green with a tick), and the link panel grows out of it.
      hold('saved', setJustSaved);
      setAnnounce(firstTime ? 'Quiz saved. Your share link is ready below.' : 'Changes saved.');
      // On phones and tablets the link panel is far below the pinned button, so bring it to the person.
      if (firstTime && window.matchMedia?.('(max-width: 1023px)').matches) {
        setTimeout(
          () =>
            document
              .getElementById('quiz-share-link')
              ?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' }),
          100
        );
      }
    } else {
      const msg = 'Failed to create quiz. Please try again.';
      setValidationError(msg);
      toast.error(msg);
    }

    setCreatingQuiz(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      hold('copied', setCopied);
      setAnnounce('Share link copied.');
    } catch (err) {
      toast.error('Could not copy link. Please select and copy it manually.');
    }
  };

  const count = quiz.questions.length;
  const completeCount = quiz.questions.filter(isQuestionComplete).length;
  const checklist = [
    { done: quiz.title.trim() !== '', label: 'A title' },
    { done: quiz.passage.trim() !== '', label: 'The Bible passage' },
    {
      done: completeCount === count,
      label: count === 1 ? 'The question, options and right answer' : `All ${count} questions, with the right answers`,
      note: completeCount === count ? null : `${completeCount} of ${count} done`,
    },
  ];
  const ready = checklist.every((c) => c.done);

  const renderSaveButton = (ref) => (
    <button
      ref={ref}
      type="button"
      onClick={generateShareLink}
      disabled={creatingQuiz}
      className={`${primaryButton} w-full active:scale-[0.98] transition-[background-color,transform] duration-200 ease-out ${
        justSaved ? '!bg-emerald-600' : ''
      }`}
    >
      {justSaved || creatingQuiz ? (
        <MorphIcon
          show={justSaved}
          on={<Check className="w-5 h-5" />}
          off={<span className="block w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin motion-reduce:animate-none" />}
        />
      ) : null}
      {justSaved ? 'Saved' : creatingQuiz ? 'Saving…' : shareLink ? 'Save changes' : 'Create the share link'}
    </button>
  );

  return (
    <div className="bg-paper-tone text-ink">
      {/* Title band, with the workspace tabs dropping onto the paper below */}
      <section className="bg-night text-white">
        <div className="container mx-auto px-4 pt-1 md:pt-16">
          <h1 className="max-md:sr-only font-display text-3xl md:text-7xl leading-[1] tracking-[-0.02em]">Create a quiz</h1>
          <p className="hidden md:block mt-4 text-xl leading-relaxed text-white/90 max-w-[52ch]">
            Write the questions, share one link with your group, and watch the answers arrive.
          </p>
          <div
            ref={tabs.containerRef}
            role="tablist"
            aria-label="Quiz creator workspace"
            className="relative isolate md:mt-10 flex gap-1 overflow-x-auto"
          >
            <span aria-hidden="true" className="rounded-t-2xl bg-paper-tone" style={tabs.indicatorStyle} />
            {TABS.map((t) => {
              const on = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  data-seg={t.id}
                  onClick={() => switchTab(t.id)}
                  className={`relative z-[1] min-h-[48px] whitespace-nowrap rounded-t-2xl px-4 md:px-6 text-base font-semibold transition-[color,background-color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue ${
                    on ? `text-ink ${tabs.ready ? '' : 'bg-paper-tone'}` : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="md:hidden">{t.short}</span>
                  <span className="hidden md:inline">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className={`container mx-auto px-4 py-6 md:py-14 ${activeTab === 'create' ? 'pb-6 lg:pb-14' : ''}`}>
        {activeTab === 'create' && (
          <div className="grid gap-6 lg:gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-6">
              <section className={panel} aria-labelledby="quiz-about">
                <h2 id="quiz-about" className="sr-only md:not-sr-only md:text-2xl font-semibold tracking-[-0.01em]">
                  About the quiz
                </h2>
                <div className="md:mt-4 grid gap-3 md:gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="quiz-title" className={fieldLabel}>
                      Title
                    </label>
                    <Input
                      id="quiz-title"
                      type="text"
                      value={quiz.title}
                      onChange={(e) => {
                        setValidationError('');
                        setQuiz((prev) => ({ ...prev, title: e.target.value }));
                      }}
                      className="!min-h-[44px] !py-2 md:!min-h-[48px] md:!py-3"
                      placeholder="e.g., John Meditation Quiz"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="quiz-passage" className={fieldLabel}>
                      Bible passage
                    </label>
                    <Input
                      id="quiz-passage"
                      type="text"
                      value={quiz.passage}
                      onChange={(e) => {
                        setValidationError('');
                        setQuiz((prev) => ({ ...prev, passage: e.target.value }));
                      }}
                      className="!min-h-[44px] !py-2 md:!min-h-[48px] md:!py-3"
                      placeholder="e.g., John 3:1-16"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => setShowDescription(true)}
                      className={`md:hidden min-h-[44px] text-base font-medium text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-btn ${
                        showDescription || quiz.description ? 'hidden' : ''
                      }`}
                    >
                      + Add a description (optional)
                    </button>
                    <div className={showDescription || quiz.description ? '' : 'hidden md:block'}>
                    <label htmlFor="quiz-description" className={fieldLabel}>
                      Description <span className="font-normal text-ink/70">(optional)</span>
                    </label>
                    <Input
                      as="textarea"
                      id="quiz-description"
                      value={quiz.description}
                      onChange={(e) => setQuiz((prev) => ({ ...prev, description: e.target.value }))}
                      rows={2}
                      placeholder="Add any context or instructions for your group"
                    />
                    </div>
                  </div>
                </div>
              </section>

              <section aria-labelledby="quiz-questions" className="pt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 id="quiz-questions" className="text-xl md:text-2xl font-semibold tracking-[-0.01em]">
                    Questions
                  </h2>
                  <p
                    className={`text-base ${
                      count >= MAX_QUESTIONS ? 'text-rose-700' : count >= WARNING_THRESHOLD ? 'text-amber-700' : 'text-ink/75'
                    }`}
                  >
                    {count} of {MAX_QUESTIONS}
                    {count >= MAX_QUESTIONS ? ', the most a quiz can have' : count >= WARNING_THRESHOLD ? ', getting long' : ''}
                  </p>
                </div>

                <div className="mt-4 space-y-4">
                  {quiz.questions.map((question, index) => (
                    <QuestionCard
                      key={question.id}
                      motionClass={
                        leavingIds.has(question.id)
                          ? 'animate-shrink-out pointer-events-none'
                          : addedIds.has(question.id)
                            ? 'animate-rise-in'
                            : ''
                      }
                      question={question}
                      index={index}
                      totalQuestions={count}
                      onUpdate={(updates) => updateQuestion(question.id, updates)}
                      onRemove={() => removeQuestion(question.id)}
                      onOptionUpdate={(optionIndex, value) => updateOption(question.id, optionIndex, value)}
                      onNumberOfOptionsChange={(newNumber) => updateNumberOfOptions(question.id, newNumber)}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addQuestion}
                  disabled={count >= MAX_QUESTIONS}
                  className="mt-4 w-full min-h-[56px] inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-tint-1 text-lg font-semibold text-brand-blue hover:bg-brand-blue hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:bg-ink/5 disabled:text-ink/50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-5 h-5" aria-hidden="true" />
                  {count >= MAX_QUESTIONS ? 'No more questions can be added' : 'Add a question'}
                </button>
              </section>
            </div>

            {/* Ready to share */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4" aria-labelledby="quiz-share">
              <p className="sr-only" aria-live="polite">
                {announce}
              </p>
              <div className={`${panel} hidden lg:block`}>
                <h2 id="quiz-share" className="text-xl md:text-2xl font-semibold tracking-[-0.01em]">
                  {shareLink ? 'Your quiz is live' : 'Ready to share?'}
                </h2>
                <ul className="mt-5 space-y-3">
                  {checklist.map((c) => (
                    <li key={c.label} className="flex items-start gap-3 text-base">
                      {c.done ? (
                        <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-emerald-600 animate-pop-in" aria-label="Done" />
                      ) : (
                        <Circle className="w-6 h-6 flex-shrink-0 text-ink/30" aria-label="Still to do" />
                      )}
                      <span>
                        {c.label}
                        {c.note && <span className="block text-sm text-ink/70">{c.note}</span>}
                      </span>
                    </li>
                  ))}
                </ul>

                <div aria-live="assertive">
                  {validationError && (
                    <p role="alert" className="hidden lg:block mt-4 rounded-xl bg-rose-50 px-4 py-3 text-base text-rose-800">
                      {validationError}
                    </p>
                  )}
                </div>

                <div className="hidden lg:block mt-6">{renderSaveButton(saveButtonRef)}</div>
                {!shareLink && (
                  <p className="hidden lg:block mt-3 text-sm text-ink/75">
                    {ready ? 'Everything is in place.' : 'Anything still missing is listed above.'}
                  </p>
                )}
              </div>

              {shareLink && (
                <Reveal getFrom={() => (saveButtonRef.current?.offsetParent ? saveButtonRef.current : barButtonRef.current)} className="bg-night text-white rounded-2xl p-4 sm:p-6">
                  <label htmlFor="quiz-share-link" className="block text-base font-semibold">
                    Send this link to your group
                  </label>
                  <input
                    id="quiz-share-link"
                    type="text"
                    value={shareLink}
                    readOnly
                    onFocus={(e) => e.target.select()}
                    className="mt-3 w-full min-h-[52px] rounded-xl bg-white/10 px-4 text-base text-white focus:outline-none focus:ring-2 focus:ring-white"
                  />
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={copyToClipboard}
                      className={`min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl text-base font-semibold transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night ${
                        copied ? 'bg-emerald-500 text-white' : 'bg-white text-night hover:bg-white/90'
                      }`}
                    >
                      <MorphIcon show={copied} on={<Check className="w-4 h-4" />} off={<Copy className="w-4 h-4" />} />
                      {copied ? 'Copied' : 'Copy link'}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${quiz.title}: ${shareLink}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[52px] inline-flex items-center justify-center rounded-xl bg-white/10 text-base font-semibold text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      WhatsApp
                    </a>
                  </div>
                  <p className="mt-4 text-base text-white/85">
                    Nobody answering needs an account. Scores appear as people finish.
                  </p>
                  <button
                    type="button"
                    onClick={() => switchTab('results')}
                    className="mt-4 inline-flex items-center gap-2 min-h-[44px] text-base font-semibold text-white underline underline-offset-4 decoration-white/40 hover:decoration-white rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Watch the results come in
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </Reveal>
              )}
            </aside>
          </div>
        )}

        {activeTab === 'create' && (
          <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_-12px_rgb(0_0_0/0.2),0_-1px_2px_rgb(0_0_0/0.08)]">
            <div aria-live="assertive">
              {validationError && (
                <p role="alert" className="mb-2 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-800">
                  {validationError}
                </p>
              )}
            </div>
            {!shareLink && (
              <p className="mb-2 text-sm text-ink/75">
                {ready ? 'Everything is in place.' : `Still to do: ${checklist.find((c) => !c.done).label.toLowerCase()}`}
              </p>
            )}
            <div className="flex gap-2">
              <div className="flex-1">{renderSaveButton(barButtonRef)}</div>
              {shareLink && (
                <button
                  type="button"
                  onClick={copyToClipboard}
                  className={`min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                    copied ? 'bg-emerald-600 text-white' : 'bg-sky-tint-1 text-brand-blue'
                  }`}
                >
                  <MorphIcon show={copied} on={<Check className="w-4 h-4" />} off={<Copy className="w-4 h-4" />} />
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'results' &&
          (quiz.id ? (
            <QuizResultsDashboard quizId={quiz.id} quizTitle={quiz.title} isFirebase={true} />
          ) : (
            <section className={`${panel} max-w-3xl`}>
              <h2 className="text-3xl font-semibold tracking-[-0.01em]">No quiz open yet</h2>
              <p className="mt-3 text-lg text-ink/85 max-w-[52ch]">
                Live results follow the quiz you just shared. Create one first, or open an earlier quiz and its results
                from your quizzes.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => switchTab('create')} className={primaryButton}>
                  Write a quiz
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('history')}
                  className="min-h-[56px] rounded-2xl bg-sky-tint-1 px-6 text-lg font-semibold text-brand-blue hover:bg-brand-blue hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  Your quizzes
                </button>
              </div>
            </section>
          ))}

        {activeTab === 'history' && (
          <QuizHistory onSelectQuiz={handleSelectQuizFromHistory} onClose={() => switchTab('create')} />
        )}
      </div>
    </div>
  );
};

export default QuizCreator;
