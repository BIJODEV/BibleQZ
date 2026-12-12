import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/create', label: 'Create a quiz' },
  { to: '/games', label: 'Games' },
  { to: '/contact', label: 'Contact' },
];

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  // The home page already has a Know Your Church card, so on phones the footer doesn't repeat it there.
  const onHome = useLocation().pathname === '/';

  return (
    <footer className="bg-night text-white">
      <div className="container mx-auto px-4 pt-4 pb-4 md:pt-14 md:pb-8">
        {/* Our sister project: one quiet row on phones, its own band from tablet up */}
        <a
          href="https://knowurchurch.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`${onHome ? 'max-md:!hidden ' : ''}group flex min-h-[48px] items-center justify-between gap-4 rounded-2xl transition-colors duration-200 md:min-h-0 md:bg-white/[0.06] md:p-6 md:px-8 md:gap-10 md:hover:bg-white/[0.09] ${focus}`}
        >
          <p className="text-base leading-relaxed">
            <span className="font-semibold">Also from us: Know Your Church.</span>{' '}
            <span className="hidden md:inline text-white/75">
              Your whole church in one place: classes, members, trips and the volunteer roster.
            </span>
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#C9A15A] md:min-h-[44px] md:gap-2 md:rounded-full md:bg-[#C9A15A] md:px-4 md:text-night md:transition-transform md:duration-150 md:ease-out md:group-active:scale-[0.97]">
            Visit
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </span>
        </a>

        <div className="mt-2 flex flex-col gap-2 md:mt-14 md:gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-baseline justify-between gap-4 md:block">
            <p className="font-display text-2xl leading-none md:text-7xl md:leading-[0.95]">BibleQ</p>
            <p className="text-sm md:mt-3 md:text-base text-white/75">Meditate · Learn · Grow</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 text-sm md:text-base md:gap-x-8">
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={`inline-flex min-h-[44px] items-center rounded-btn text-white/80 hover:text-white transition-colors duration-200 ${focus}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <p className="mt-2 md:mt-10 text-sm text-white/60">{`© ${currentYear} BibleQ`}<span className="hidden md:inline">{' · Helping groups grow in Scripture'}</span></p>
      </div>
    </footer>
  );
};

export default Footer;
