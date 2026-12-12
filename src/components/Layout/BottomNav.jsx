import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { House, Play, Plus } from 'lucide-react';
import { HeaderToneContext } from './headerTone';

const ITEMS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/games', label: 'Games', icon: Play },
  { to: '/create', label: 'Create', icon: Plus },
];

/* The phone's main navigation, in thumb reach. It steps aside while a quiz or game is on
   (useHideChrome), and on screens that already have their own bottom bar. */
const BottomNav = () => {
  const { pathname } = useLocation();
  const { navHidden } = useContext(HeaderToneContext);
  if (navHidden || pathname.startsWith('/quiz')) return null;

  return (
    <>
      {/* Keeps the foot of the page clear of the fixed bar. */}
      <div aria-hidden="true" className="h-16 bg-night md:hidden" />
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-3 bg-white text-ink shadow-[0_-8px_24px_-12px_rgb(14_23_38/0.25)] md:hidden">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="group flex flex-col items-center justify-center gap-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue"
          >
            <span className="flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-200 group-aria-[current=page]:bg-brand-blue/[0.16] group-active:bg-ink/[0.06]">
              <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default BottomNav;
