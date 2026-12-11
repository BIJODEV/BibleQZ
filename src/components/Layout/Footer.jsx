import React from 'react';
import { Link } from 'react-router-dom';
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

  return (
    <footer className="bg-night text-white">
      <div className="container mx-auto px-4 pt-8 pb-6 md:pt-14 md:pb-8">
        {/* Our sister project, given its own band rather than a button in the header */}
        <a
          href="https://knowurchurch.com"
          target="_blank"
          rel="noopener noreferrer"
          className={`group flex flex-col gap-4 rounded-2xl bg-white/[0.06] p-4 md:p-6 md:flex-row md:items-center md:justify-between md:gap-10 md:px-8 transition-colors duration-200 hover:bg-white/[0.09] ${focus}`}
        >
          <p className="text-base leading-relaxed">
            <span className="font-semibold">Also from us: Know Your Church.</span>{' '}
            <span className="hidden sm:inline text-white/75">
              Your whole church in one place: classes, members, trips and the volunteer roster.
            </span>
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#C9A15A] px-4 min-h-[44px] text-base font-semibold text-night transition-transform duration-150 ease-out group-active:scale-[0.97] md:self-auto">
            Visit the site
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </span>
        </a>

        <div className="mt-8 flex flex-col gap-6 md:mt-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-4xl leading-[0.95] md:text-7xl">BibleQ</p>
            <p className="mt-2 text-sm md:text-base text-white/75">Meditate · Learn · Grow</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-1 text-sm md:text-base md:gap-x-8">
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={`inline-flex min-h-[44px] items-center rounded-btn text-white/80 hover:text-white transition-colors duration-200 ${focus}`}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <p className="mt-6 md:mt-10 text-sm text-white/60">{`© ${currentYear} BibleQ · Helping groups grow in Scripture`}</p>
      </div>
    </footer>
  );
};

export default Footer;
