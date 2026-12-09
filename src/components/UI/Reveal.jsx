import React from 'react';
import { useRevealFrom } from './motion';

/*
 * A block that opens with a circular wipe starting at another element (getFrom), so it reads
 * as that element growing into this one rather than something new appearing.
 */
const Reveal = ({ getFrom, className = '', children, ...rest }) => {
  const ref = useRevealFrom(getFrom);
  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
};

export default Reveal;
