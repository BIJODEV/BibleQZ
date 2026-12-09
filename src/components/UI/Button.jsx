import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-brand-blue text-white shadow-brand hover:bg-blue-700 focus-visible:ring-brand-blue',
  secondary: 'bg-white text-ink border border-mist hover:bg-gray-50 focus-visible:ring-brand-blue',
  accent: 'bg-brand-violet text-white shadow-brand hover:bg-purple-700 focus-visible:ring-brand-violet',
  ghost: 'bg-transparent text-brand-blue hover:bg-sky-tint-1 focus-visible:ring-brand-blue',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500',
  'outline-inverse': 'bg-transparent border border-white text-white hover:bg-white hover:text-brand-blue focus-visible:ring-white',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

const Button = ({
  variant = 'primary',
  size,
  as: Component = 'button',
  className = '',
  children,
  ...props
}) => {
  const variantClasses = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClasses = size ? (SIZE_CLASSES[size] || '') : '';
  const typeProp = Component === 'button' && !props.type ? { type: 'button' } : {};

  return (
    <Component
      {...typeProp}
      className={`inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Button;
