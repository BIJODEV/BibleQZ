import React from 'react';

/*
 * Two icons in one place that change through a blur, so the change reads as a morph rather
 * than a glitch. Both stay mounted; the hidden one is blurred, shrunk and transparent.
 */
const MorphIcon = ({ show, on, off, className = '' }) => {
  const layer =
    'col-start-1 row-start-1 flex items-center justify-center transition-[opacity,filter,transform] duration-200 ease-out motion-reduce:transition-none';
  const hidden = 'opacity-0 blur-[3px] scale-50';
  return (
    <span className={`inline-grid ${className}`} aria-hidden="true">
      <span className={`${layer} ${show ? hidden : ''}`}>{off}</span>
      <span className={`${layer} ${show ? '' : hidden}`}>{on}</span>
    </span>
  );
};

export default MorphIcon;
