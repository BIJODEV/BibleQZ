import React from 'react';

const BASE_CLASSES =
  'w-full rounded-btn border border-field bg-white px-4 py-3 min-h-[48px] text-base text-ink placeholder-slate-body transition-colors focus:outline-none focus:ring-2 focus:ring-brand-blue focus:border-brand-blue disabled:bg-gray-50 disabled:text-slate-body/60 disabled:cursor-not-allowed';

const Input = ({ as: Component = 'input', className = '', ...props }) => {
  return (
    <Component
      className={`${BASE_CLASSES} ${className}`}
      {...props}
    />
  );
};

export default Input;
