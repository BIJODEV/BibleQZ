import React from 'react';
import { Trash2, Check } from 'lucide-react';
import Input from '../UI/Input';
import { useSlidingIndicator } from '../UI/motion';

const LETTERS = ['A', 'B', 'C', 'D'];

const QuestionCard = ({
  question,
  index,
  totalQuestions = 1,
  onUpdate,
  onRemove,
  onOptionUpdate,
  onNumberOfOptionsChange,
  motionClass = '',
}) => {
  const activeCount = question.numberOfOptions || 4;
  const counter = useSlidingIndicator(activeCount);
  const questionTextId = `question-text-${question.id}`;
  const explanationId = `question-explanation-${question.id}`;
  const countLabelId = `question-options-count-${question.id}`;

  return (
    <section className={`bg-white rounded-2xl p-5 sm:p-7 ${motionClass}`} aria-labelledby={`question-heading-${question.id}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 id={`question-heading-${question.id}`} className="text-xl font-semibold">
          Question {index + 1}
        </h3>
        {totalQuestions > 1 && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove Question ${index + 1}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-base font-medium text-rose-700 hover:bg-rose-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Remove</span>
          </button>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor={questionTextId} className="block text-base font-semibold text-ink mb-2">
          Question
        </label>
        <Input
          as="textarea"
          id={questionTextId}
          value={question.question}
          onChange={(e) => onUpdate({ question: e.target.value })}
          className="!text-base"
          rows={2}
          placeholder="e.g., Who came to Jesus by night?"
          required
        />
      </div>

      <fieldset className="mt-6">
        <legend className="sr-only">Options for question {index + 1}, with the right one marked</legend>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base font-semibold text-ink" aria-hidden="true">
            Options, with the right one marked
          </p>
          <div className="flex items-center gap-2">
            <span id={countLabelId} className="text-sm text-ink/75">
              How many
            </span>
            <div
              ref={counter.containerRef}
              role="group"
              aria-labelledby={countLabelId}
              className="relative flex gap-1 rounded-xl bg-paper-tone p-1"
            >
              <span aria-hidden="true" className="rounded-lg bg-white" style={counter.indicatorStyle} />
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  data-seg={n}
                  aria-pressed={activeCount === n}
                  onClick={() => onNumberOfOptionsChange(n)}
                  className={`relative w-11 h-10 rounded-lg text-base font-semibold transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
                    activeCount === n ? `text-ink ${counter.ready ? '' : 'bg-white'}` : 'text-ink/70 hover:text-ink'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 stagger-in">
          {question.options.slice(0, activeCount).map((option, optionIndex) => {
            const letter = LETTERS[optionIndex];
            const optionInputId = `question-${question.id}-option-${optionIndex}`;
            const isCorrect = question.correctAnswer === optionIndex;
            return (
              <div
                key={optionIndex}
                className={`flex items-center gap-3 rounded-xl p-2 pl-3 transition-colors duration-200 ${
                  isCorrect ? 'bg-emerald-50' : 'bg-paper-tone'
                }`}
              >
                <label className="relative flex-shrink-0 cursor-pointer" title="Mark as the right answer">
                  <input
                    type="radio"
                    name={`correct-${question.id}`}
                    checked={isCorrect}
                    onChange={() => onUpdate({ correctAnswer: optionIndex })}
                    className="peer sr-only"
                  />
                  <span className="sr-only">Mark option {letter} as correct answer</span>
                  <span
                    aria-hidden="true"
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-base font-bold transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-blue peer-focus-visible:ring-offset-2 ${
                      isCorrect ? 'bg-emerald-600 text-white' : 'bg-white text-ink/70 hover:text-ink'
                    }`}
                  >
                    {isCorrect ? <Check className="w-5 h-5 animate-pop-in" /> : letter}
                  </span>
                </label>
                <label htmlFor={optionInputId} className="sr-only">
                  Option {letter}
                </label>
                <Input
                  id={optionInputId}
                  type="text"
                  value={option}
                  onChange={(e) => onOptionUpdate(optionIndex, e.target.value)}
                  className="min-h-[48px] !text-base"
                  placeholder={`Option ${letter}`}
                />
                {isCorrect && (
                  <span className="hidden sm:block flex-shrink-0 pr-2 text-sm font-semibold text-emerald-700">Right answer</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-ink/75">Tap a letter to mark that option as the right answer.</p>
      </fieldset>

      <div className="mt-6">
        <label htmlFor={explanationId} className="block text-base font-semibold text-ink mb-2">
          Explanation <span className="font-normal text-ink/70">(optional, shown after answering)</span>
        </label>
        <Input
          as="textarea"
          id={explanationId}
          value={question.explanation}
          onChange={(e) => onUpdate({ explanation: e.target.value })}
          className="!text-base"
          rows={2}
          placeholder="Why this is the right answer, with the verse"
        />
      </div>
    </section>
  );
};

export default QuestionCard;
