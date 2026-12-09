import React from 'react';
import { Trash2 } from 'lucide-react';
import Input from '../UI/Input';

const QuestionCard = ({
  question,
  index,
  totalQuestions = 1,
  onUpdate,
  onRemove,
  onOptionUpdate,
  onNumberOfOptionsChange,
}) => {
  const optionLabels = ['A', 'B', 'C', 'D'];
  const activeCount = question.numberOfOptions || 4;
  const questionTextId = `question-text-${question.id}`;
  const optionsCountId = `question-options-count-${question.id}`;
  const explanationId = `question-explanation-${question.id}`;

  const handleNumberOfOptionsChange = (e) => {
    const newNumber = parseInt(e.target.value, 10);
    onNumberOfOptionsChange(newNumber);
  };

  return (
    <div className="border border-mist rounded-2xl p-4 sm:p-6 bg-white shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-center gap-3 mb-4">
        <h3 className="text-lg sm:text-xl font-heading font-semibold text-brand-blue">
          Question {index + 1}
        </h3>
        {totalQuestions > 1 && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove Question ${index + 1}`}
            title="Remove Question"
            className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-btn inline-flex items-center space-x-1.5 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Remove</span>
          </button>
        )}
      </div>

      {/* Question Input */}
      <div className="mb-4 sm:mb-6">
        <label htmlFor={questionTextId} className="block text-sm font-medium text-ink mb-2">
          Question Text *
        </label>
        <Input
          as="textarea"
          id={questionTextId}
          value={question.question}
          onChange={(e) => onUpdate({ question: e.target.value })}
          className="text-sm sm:text-base"
          rows={3}
          placeholder="Enter your question here..."
          required
        />
      </div>

      {/* Number of Options Selector */}
      <div className="mb-4 sm:mb-6">
        <label htmlFor={optionsCountId} className="block text-sm font-medium text-ink mb-2">
          Number of Options
        </label>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <select
            id={optionsCountId}
            value={activeCount}
            onChange={handleNumberOfOptionsChange}
            className="w-full sm:w-48 px-4 py-2.5 border border-mist rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue text-sm sm:text-base text-ink bg-white transition-colors"
          >
            <option value={2}>2 Options</option>
            <option value={3}>3 Options</option>
            <option value={4}>4 Options</option>
          </select>
          <p className="text-xs sm:text-sm text-slate-body">
            Choose how many options this question should have
          </p>
        </div>
      </div>

      {/* Options */}
      <fieldset className="space-y-3 mb-4 sm:mb-6">
        <legend className="block text-sm font-medium text-ink mb-2">
          Options (Select the correct answer) *
        </legend>

        {question.options.map((option, optionIndex) => {
          const isActive = optionIndex < activeCount;
          const optionLabel = optionLabels[optionIndex];
          const optionInputId = `question-${question.id}-option-${optionIndex}`;
          const isCorrect = question.correctAnswer === optionIndex;

          return (
            <div
              key={optionIndex}
              className={`flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-4 rounded-xl border transition-colors ${
                isActive
                  ? isCorrect
                    ? 'bg-sky-tint-1/40 border-brand-blue/50'
                    : 'bg-white border-mist'
                  : 'bg-gray-50 border-transparent opacity-60'
              }`}
            >
              {/* Radio + Label Container */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <input
                  type="radio"
                  name={`correct-${question.id}`}
                  aria-label={`Mark option ${optionLabel} as correct answer`}
                  checked={isCorrect}
                  onChange={() => onUpdate({ correctAnswer: optionIndex })}
                  className="h-5 w-5 text-brand-blue focus:ring-2 focus:ring-brand-blue border-mist flex-shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  disabled={!isActive}
                />

                <label
                  htmlFor={optionInputId}
                  className={`font-semibold w-6 text-center flex-shrink-0 ${
                    isActive ? 'text-brand-blue' : 'text-slate-body/50'
                  }`}
                >
                  {optionLabel}
                </label>
              </div>

              {/* Option Input */}
              <Input
                id={optionInputId}
                type="text"
                value={option}
                onChange={(e) => onOptionUpdate(optionIndex, e.target.value)}
                className="text-sm sm:text-base"
                placeholder={
                  isActive
                    ? `Option ${optionLabel}`
                    : 'Disabled (increase options above)'
                }
                disabled={!isActive}
              />
            </div>
          );
        })}
      </fieldset>

      {/* Explanation (Optional) */}
      <div>
        <label htmlFor={explanationId} className="block text-sm font-medium text-ink mb-2">
          Explanation (Optional)
        </label>
        <Input
          as="textarea"
          id={explanationId}
          value={question.explanation}
          onChange={(e) => onUpdate({ explanation: e.target.value })}
          className="text-sm sm:text-base"
          rows={2}
          placeholder="Add explanation for the correct answer..."
        />
      </div>
    </div>
  );
};

export default QuestionCard;