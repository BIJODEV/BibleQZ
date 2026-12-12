import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const MODULES = [
  { label: 'Sunday School', desc: 'Classes, attendance and this week’s memory verse.' },
  { label: 'Members & Committee', desc: 'One directory for the whole congregation.' },
  { label: 'Trips & Outings', desc: 'Plan the day, collect names, share the details.' },
  { label: 'Volunteers & Duty Roster', desc: 'Who is serving this Sunday, and who is next.' },
];

const KnowMyChurchPromo = () => {
  return (
    <section className="md:bg-paper-tone py-6 md:py-36">
      <div className="container mx-auto px-4 md:hidden">
        <div className="reveal rounded-2xl bg-paper-tone p-4">
          <h2 className="font-display text-[22px] font-semibold leading-tight text-ink">Your whole church in one place</h2>
          <p className="mt-2 text-sm text-ink/75">Sunday school, members, trips and the duty roster, in Know Your Church.</p>
          <a
            href="https://knowurchurch.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-btn text-[15px] font-semibold text-[#7A5A1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15A]"
          >
            Start a free trial
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="container mx-auto px-4 grid gap-8 md:gap-12 lg:grid-cols-12 max-md:hidden">
        <div className="lg:col-span-5">
          <h2 className="reveal font-display text-3xl md:text-6xl leading-[1.02] tracking-[-0.01em] text-ink">
            Your whole church in one place
          </h2>
          <p className="reveal mt-4 md:mt-6 text-base md:text-lg leading-relaxed text-ink" style={{ transitionDelay: '80ms' }}>
            Know Your Church keeps classes, members, trips and the volunteer roster under one church code.{' '}
            <span className="hidden sm:inline">Each class gets one link for the WhatsApp group. No app to download, and the free trial needs no credit card.</span>
          </p>
          <div className="reveal mt-6 md:mt-8" style={{ transitionDelay: '160ms' }}>
            <a
              href="https://knowurchurch.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#C9A15A] text-[#141F38] px-6 min-h-[48px] rounded-btn hover:bg-[#D4AC66] transition-colors font-semibold text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15A] focus-visible:ring-offset-2"
            >
              Start a free trial
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <ul className="lg:col-span-6 lg:col-start-7 grid gap-y-6 md:gap-y-10 gap-x-10 sm:grid-cols-2 content-center">
          {MODULES.map(({ label, desc }, i) => (
            <li key={label} className="reveal" style={{ transitionDelay: `${i * 50}ms` }}>
              <h3 className="font-display text-xl md:text-3xl leading-tight text-ink">{label}</h3>
              <p className="mt-1 md:mt-2 text-base md:text-[17px] leading-relaxed text-ink/85">{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default KnowMyChurchPromo;
