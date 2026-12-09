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
    <section className="bg-paper-tone py-24 md:py-36">
      <div className="container mx-auto px-4 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="reveal font-display text-4xl md:text-6xl leading-[1.02] tracking-[-0.01em] text-ink">
            Your whole church in one place
          </h2>
          <p className="reveal mt-6 text-lg leading-relaxed text-ink" style={{ transitionDelay: '80ms' }}>
            Know Your Church keeps classes, members, trips and the volunteer roster under one church code.
            Each class gets one link for the WhatsApp group. No app to download, and the free trial needs no credit card.
          </p>
          <div className="reveal mt-8" style={{ transitionDelay: '160ms' }}>
            <a
              href="https://knowurchurch.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#C9A15A] text-[#141F38] px-7 py-3.5 rounded-btn hover:bg-[#D4AC66] transition-colors font-semibold text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15A] focus-visible:ring-offset-2"
            >
              Start a free trial
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <ul className="lg:col-span-6 lg:col-start-7 grid gap-y-10 gap-x-10 sm:grid-cols-2 content-center">
          {MODULES.map(({ label, desc }, i) => (
            <li key={label} className="reveal" style={{ transitionDelay: `${i * 70}ms` }}>
              <h3 className="font-display text-2xl md:text-3xl leading-tight text-ink">{label}</h3>
              <p className="mt-2 text-[17px] leading-relaxed text-ink/85">{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default KnowMyChurchPromo;
