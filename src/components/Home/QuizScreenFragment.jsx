import React from 'react';

/* A still of the screen a group member sees after opening the link, plus the leader's live results. */
const QuizScreenFragment = () => (
  <div data-ui className="relative" aria-hidden="true">
    <div className="bg-white rounded-2xl border border-mist p-5 sm:p-7 md:mr-16">
      <div className="flex justify-between text-sm text-slate-body mb-2">
        <span>Question 3 of 10</span>
        <span>30% Complete</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden mb-6">
        <div className="bg-brand-blue h-2.5 rounded-full w-[30%]" />
      </div>
      <p className="text-xl sm:text-2xl font-heading font-bold text-ink mb-3 leading-tight">
        Who was thrown into the den of lions?
      </p>
      <div className="text-sm font-medium text-slate-body bg-slate-50 border border-mist inline-flex px-4 py-1.5 rounded-full mb-6">
        Bible Passage: Daniel 6
      </div>
      <div className="space-y-3">
        {['Joseph', 'Daniel', 'Jonah', 'Elijah'].map((opt, i) => {
          const selected = i === 1;
          return (
            <div
              key={opt}
              className={`w-full p-3.5 rounded-xl border-2 flex items-center gap-4 ${
                selected ? 'border-brand-blue bg-brand-blue/5 text-brand-blue' : 'border-mist text-ink'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-heading font-semibold text-sm ${
                  selected ? 'border-brand-blue bg-brand-blue text-white' : 'border-mist text-slate-body'
                }`}
              >
                {'ABCD'[i]}
              </span>
              <span className={`text-base ${selected ? 'font-medium' : ''}`}>{opt}</span>
            </div>
          );
        })}
      </div>
    </div>

    <div className="bg-white rounded-2xl border border-mist shadow-xl p-5 w-[17rem] mt-4 md:mt-0 md:absolute md:-right-2 md:-bottom-10">
      <p className="text-sm font-semibold text-ink mb-3">Live results · Youth group</p>
      <table className="w-full text-sm">
        <tbody>
          {[
            ['Anna', '9/10'],
            ['Samuel', '8/10'],
            ['Grace', '8/10'],
            ['Joel', '7/10'],
          ].map(([name, score]) => (
            <tr key={name} className="border-t border-mist">
              <td className="py-2 text-ink">{name}</td>
              <td className="py-2 text-right font-semibold text-brand-blue">{score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default QuizScreenFragment;
