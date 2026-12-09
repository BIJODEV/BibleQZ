import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PenLine, BarChart3, History, Plus, CheckCircle2, Copy, Check, Eye, AlertCircle } from 'lucide-react';
import { createQuizInFirestore, saveQuizToUserHistory } from '../../utils/firebaseQuiz';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import Button from '../UI/Button';
import Input from '../UI/Input';
import QuestionCard from './QuestionCard';
import QuizResultsDashboard from './QuizResultsDashboard';
import QuizHistory from './QuizHistory';

const createEmptyQuestion = () => ({
  id: Date.now() + Math.random(),
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  explanation: '',
  numberOfOptions: 4,
});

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
  const [validationError, setValidationError] = useState('');
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    initialTab === 'history' || initialTab === 'results' ? initialTab : 'create'
  );
  const [creatingQuiz, setCreatingQuiz] = useState(false);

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

  // Question limits
  const MAX_QUESTIONS = 35;
  const WARNING_THRESHOLD = 30;

  const addQuestion = () => {
    if (quiz.questions.length >= MAX_QUESTIONS) {
      toast.warning(`Maximum ${MAX_QUESTIONS} questions allowed per quiz.`);
      return;
    }

    if (quiz.questions.length === WARNING_THRESHOLD - 1) {
      toast.info(`Tip: Shorter quizzes (under ${WARNING_THRESHOLD} questions) keep group participation higher.`);
    }

    setQuiz(prev => ({
      ...prev,
      questions: [...prev.questions, createEmptyQuestion()],
    }));
  };

  const updateQuestion = (questionId, updates) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map(q =>
        q.id === questionId ? { ...q, ...updates } : q
      )
    }));
  };

  const removeQuestion = (questionId) => {
    if (quiz.questions.length > 1) {
      setQuiz(prev => ({
        ...prev,
        questions: prev.questions.filter(q => q.id !== questionId)
      }));
    }
  };

  const updateOption = (questionId, optionIndex, value) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map(q =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((opt, idx) =>
                idx === optionIndex ? value : opt
              )
            }
          : q
      )
    }));
  };

  const updateNumberOfOptions = (questionId, newNumberOfOptions) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map(q => {
        if (q.id === questionId) {
          const currentOptions = [...q.options];

          let newOptions;
          if (newNumberOfOptions > currentOptions.length) {
            newOptions = [...currentOptions, ...Array(newNumberOfOptions - currentOptions.length).fill('')];
          } else {
            newOptions = currentOptions.slice(0, newNumberOfOptions);
          }

          let newCorrectAnswer = q.correctAnswer;
          if (q.correctAnswer >= newNumberOfOptions) {
            newCorrectAnswer = newNumberOfOptions - 1;
          }

          return {
            ...q,
            numberOfOptions: newNumberOfOptions,
            options: newOptions,
            correctAnswer: newCorrectAnswer
          };
        }
        return q;
      })
    }));
  };

  const validateQuiz = () => {
    if (!quiz.title.trim()) {
      const msg = 'Please enter a quiz title.';
      setValidationError(msg);
      toast.error(msg);
      return false;
    }

    if (!quiz.passage.trim()) {
      const msg = 'Please enter a Bible passage.';
      setValidationError(msg);
      toast.error(msg);
      return false;
    }

    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions[i];
      if (!q.question.trim()) {
        const msg = `Please enter the question text for Question ${i + 1}.`;
        setValidationError(msg);
        toast.error(msg);
        return false;
      }

      for (let j = 0; j < q.numberOfOptions; j++) {
        if (!q.options[j].trim()) {
          const msg = `Please fill in all ${q.numberOfOptions} options for Question ${i + 1}.`;
          setValidationError(msg);
          toast.error(msg);
          return false;
        }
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
      questions: quizFromHistory.questions.map(q => ({
        ...q,
        id: Date.now() + Math.random(),
        numberOfOptions: q.numberOfOptions || q.options.length
      }))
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
      version: '1.0'
    };

    const success = await createQuizInFirestore(quizData);

    if (success && user) {
      const link = `${window.location.origin}/quiz?quizId=${quizData.id}`;
      await saveQuizToUserHistory(user.uid, {
        id: quizData.id,
        title: quizData.title,
        passage: quizData.passage,
        description: quizData.description,
        questions: quizData.questions,
        createdAt: quizData.createdAt,
        shareLink: link,
      });

      setShareLink(link);
      setQuiz(quizData);
      toast.success('Quiz created! Share link is ready below.');
    } else if (success) {
      const link = `${window.location.origin}/quiz?quizId=${quizData.id}`;
      setShareLink(link);
      setQuiz(quizData);
      toast.success('Quiz created! Share link is ready below.');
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
      setCopied(true);
      toast.success('Share link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Could not copy link. Please select and copy it manually.');
    }
  };

  const tabClass = (tabName) =>
    `py-3.5 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-t-btn ${
      activeTab === tabName
        ? 'border-brand-blue text-brand-blue'
        : 'border-transparent text-slate-body hover:text-ink hover:border-mist'
    }`;

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="border-b border-mist overflow-x-auto">
        <nav role="tablist" aria-label="Quiz creator workspace" className="-mb-px flex space-x-6 sm:space-x-8">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'create'}
            onClick={() => switchTab('create')}
            className={tabClass('create')}
          >
            <PenLine className="w-4 h-4" />
            <span>Create Quiz</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'results'}
            onClick={() => switchTab('results')}
            className={tabClass('results')}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Live Results</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'history'}
            onClick={() => switchTab('history')}
            className={tabClass('history')}
          >
            <History className="w-4 h-4" />
            <span>Quiz History</span>
          </button>
        </nav>
      </div>

      {activeTab === 'create' && (
        <>
          {validationError && (
            <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-red-800">{validationError}</p>
            </div>
          )}

          {/* Quiz Basic Info */}
          <div className="card border border-mist rounded-2xl p-6 shadow-sm bg-white">
            <h2 className="text-xl font-heading font-bold text-ink mb-6">Quiz Information</h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="quiz-title" className="block text-sm font-medium text-ink mb-2">
                  Quiz Title *
                </label>
                <Input
                  id="quiz-title"
                  type="text"
                  value={quiz.title}
                  onChange={(e) => {
                    setValidationError('');
                    setQuiz(prev => ({ ...prev, title: e.target.value }));
                  }}
                  className="text-base"
                  placeholder="e.g., John Meditation Quiz"
                  required
                />
              </div>

              <div>
                <label htmlFor="quiz-passage" className="block text-sm font-medium text-ink mb-2">
                  Bible Passage *
                </label>
                <Input
                  id="quiz-passage"
                  type="text"
                  value={quiz.passage}
                  onChange={(e) => {
                    setValidationError('');
                    setQuiz(prev => ({ ...prev, passage: e.target.value }));
                  }}
                  className="text-base"
                  placeholder="e.g., John 3:1-16"
                  required
                />
              </div>

              <div>
                <label htmlFor="quiz-description" className="block text-sm font-medium text-ink mb-2">
                  Description (Optional)
                </label>
                <Input
                  as="textarea"
                  id="quiz-description"
                  value={quiz.description}
                  onChange={(e) => setQuiz(prev => ({ ...prev, description: e.target.value }))}
                  className="text-base"
                  rows={3}
                  placeholder="Add any additional context or instructions..."
                />
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="card border border-mist rounded-2xl p-6 shadow-sm bg-white">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-heading font-bold text-ink">Questions</h2>
              <div className="text-right">
                <span className="text-sm text-slate-body block">
                  {quiz.questions.length} of {MAX_QUESTIONS} questions
                </span>
                {quiz.questions.length >= WARNING_THRESHOLD && quiz.questions.length < MAX_QUESTIONS && (
                  <span className="text-xs text-amber-600 font-medium">
                    • Quiz is getting long
                  </span>
                )}
                {quiz.questions.length >= MAX_QUESTIONS && (
                  <span className="text-xs text-red-600 font-medium">
                    • Maximum reached
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-6">
              {quiz.questions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  index={index}
                  totalQuestions={quiz.questions.length}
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
              disabled={quiz.questions.length >= MAX_QUESTIONS}
              className={`w-full mt-6 border-2 border-dashed rounded-xl p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                quiz.questions.length >= MAX_QUESTIONS
                  ? 'border-mist bg-gray-50 text-slate-body/50 cursor-not-allowed'
                  : 'border-mist text-slate-body hover:text-brand-blue hover:border-brand-blue hover:bg-sky-tint-1/30'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Plus className="w-5 h-5" />
                <span className="font-heading font-semibold">
                  {quiz.questions.length >= MAX_QUESTIONS
                    ? 'Maximum Questions Reached'
                    : 'Add Another Question'}
                </span>
              </div>
              {quiz.questions.length >= WARNING_THRESHOLD && quiz.questions.length < MAX_QUESTIONS && (
                <p className="text-xs text-amber-600 mt-1.5">
                  {MAX_QUESTIONS - quiz.questions.length} questions remaining
                </p>
              )}
            </button>
          </div>

          {/* Primary Publish CTA */}
          <div className="flex justify-end">
            <Button
              variant="primary"
              onClick={generateShareLink}
              disabled={creatingQuiz}
              className="w-full sm:w-auto px-8 py-4 text-lg"
            >
              {creatingQuiz ? 'Creating Quiz...' : shareLink ? 'Update & Get Share Link' : 'Generate Share Link'}
            </Button>
          </div>

          {/* Share Link Section */}
          {shareLink && (
            <div className="card bg-green-50 border border-green-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center space-x-2 mb-4">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-heading font-semibold text-green-800">
                  Quiz Created Successfully!
                </h3>
              </div>
              <p className="text-green-700 mb-4 text-sm md:text-base">
                Share this link with participants. Results will appear in real-time:
              </p>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mb-4">
                <input
                  type="text"
                  aria-label="Shareable quiz link"
                  value={shareLink}
                  readOnly
                  onFocus={(e) => e.target.select()}
                  className="flex-1 p-3 border border-green-300 rounded-btn bg-white text-green-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
                />
                <Button
                  variant="primary"
                  onClick={copyToClipboard}
                  className="!bg-green-600 hover:!bg-green-700 border-transparent w-full sm:w-auto px-5 py-3"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </Button>
              </div>

              <div className="text-sm text-green-700 space-y-2">
                <p className="flex items-center space-x-2"><Check className="w-4 h-4" /> <span>Share via Zoom, Teams, WhatsApp, or email</span></p>
                <p className="flex items-center space-x-2"><Check className="w-4 h-4" /> <span>Real-time results automatically appear</span></p>
                <p className="flex items-center space-x-2"><Check className="w-4 h-4" /> <span>No action needed from participants after quiz</span></p>
              </div>

              <div className="mt-6 pt-4 border-t border-green-200">
                <button
                  type="button"
                  onClick={() => switchTab('results')}
                  className="text-green-800 hover:text-green-950 font-semibold inline-flex items-center space-x-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 rounded-btn px-2 py-1"
                >
                  <Eye className="w-4 h-4" />
                  <span>Watch Live Results</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'results' && (
        quiz.id ? (
          <QuizResultsDashboard
            quizId={quiz.id}
            quizTitle={quiz.title}
            isFirebase={true}
          />
        ) : (
          <div className="card text-center rounded-2xl border border-mist p-12 bg-white">
            <div className="flex justify-center mb-6">
              <BarChart3 className="w-16 h-16 text-mist" />
            </div>
            <h3 className="text-xl font-heading font-bold text-ink mb-4">No Active Quiz</h3>
            <p className="text-slate-body mb-8 max-w-md mx-auto">
              Create a quiz first to see live results, or check your Quiz History for previous results.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="primary"
                onClick={() => switchTab('create')}
                className="px-6 py-3"
              >
                <PenLine className="w-4 h-4" />
                <span>Create a Quiz</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => switchTab('history')}
                className="px-6 py-3"
              >
                <History className="w-4 h-4" />
                <span>View Quiz History</span>
              </Button>
            </div>
          </div>
        )
      )}

      {activeTab === 'history' && (
        <QuizHistory
          onSelectQuiz={handleSelectQuizFromHistory}
          onClose={() => switchTab('create')}
        />
      )}
    </div>
  );
};

export default QuizCreator;