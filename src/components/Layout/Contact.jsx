import React, { useState } from 'react';
import { Mail, ArrowUpRight } from 'lucide-react';
import MetaTags from '../SEO/MetaTags';
import { useSlidingIndicator } from '../UI/motion';

const EMAIL = 'bijodev1@gmail.com';
const PHOTO = (w) => `${process.env.PUBLIC_URL}/verses/matthew-4-${w}.webp`;

// What the email is about decides its subject and a short outline to fill in.
const TOPICS = [
  {
    id: 'idea',
    label: 'An idea for a game or feature',
    subject: 'BibleQ idea',
    body: 'My idea:\n\nHow a group would use it:\n',
  },
  {
    id: 'mistake',
    label: 'A mistake in a game or quiz',
    subject: 'BibleQ: a mistake to fix',
    body: 'Which game or quiz:\n\nThe question or answer:\n\nWhat is wrong:\n',
  },
  {
    id: 'help',
    label: 'Help with a quiz I made',
    subject: 'BibleQ: help with my quiz',
    body: 'Quiz title or link:\n\nWhat happened:\n',
  },
  {
    id: 'hello',
    label: 'Just saying hello',
    subject: 'Hello from a BibleQ user',
    body: '',
  },
];

const mailto = (topic) => {
  const params = [`subject=${encodeURIComponent(topic.subject)}`];
  if (topic.body) params.push(`body=${encodeURIComponent(topic.body)}`);
  return `mailto:${EMAIL}?${params.join('&')}`;
};

const Contact = () => {
  const [topicId, setTopicId] = useState('idea');
  const picker = useSlidingIndicator(topicId);
  const topic = TOPICS.find((t) => t.id === topicId);

  return (
    <div className="bg-white text-ink">
      <MetaTags
        title="Contact Us - BibleQ"
        description="Have feedback, ideas, or questions about BibleQ? Get in touch."
      />
      <section className="grid lg:grid-cols-2 lg:min-h-[calc(100svh-4.5rem)]">
        <div className="px-4 sm:px-8 lg:pl-[calc((100vw-1024px)/2+1rem)] xl:pl-[calc((100vw-1280px)/2+1rem)] 2xl:pl-[calc((100vw-1536px)/2+1rem)] lg:pr-16 pt-2 pb-8 md:py-20 flex flex-col justify-center">
          <h1 className="font-display text-[28px] md:text-8xl leading-tight md:leading-none tracking-[-0.02em]">Write to us</h1>
          <p className="mt-1 text-sm text-ink/75 md:hidden">An idea, a mistake, or just hello.</p>
          <p className="max-md:hidden md:mt-6 text-lg md:text-xl leading-relaxed max-w-[46ch]">
            A game idea, a wrong answer you spotted, a quiz that didn’t work, or just hello. It all comes to the same
            inbox.
          </p>

          <fieldset className="mt-6 md:mt-10">
            <legend className="text-lg font-semibold">What’s it about?</legend>
            <div ref={picker.containerRef} className="relative isolate mt-3 md:mt-4 grid sm:grid-cols-2 gap-2 md:gap-2.5 max-w-xl">
              <span aria-hidden="true" className="z-[1] rounded-2xl bg-brand-blue" style={picker.indicatorStyle} />
              {TOPICS.map((t) => {
                const on = t.id === topicId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    data-seg={t.id}
                    onClick={() => setTopicId(t.id)}
                    className={`group relative min-h-[48px] md:min-h-[56px] rounded-2xl px-5 py-3 text-left text-base font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 ${
                      on ? 'text-white' : 'text-ink'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-2xl transition-colors duration-200 ${
                        on && !picker.ready ? 'bg-brand-blue' : 'bg-paper-tone group-hover:bg-sky-tint-1'
                      }`}
                    />
                    <span className="relative z-[2]">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 md:mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 md:gap-y-4">
            <a
              href={mailto(topic)}
              className="group inline-flex items-center justify-center max-md:w-full gap-3 min-h-[52px] md:min-h-[56px] rounded-2xl bg-ink px-8 text-lg font-semibold text-white hover:bg-night transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
            >
              <Mail className="w-5 h-5" aria-hidden="true" />
              Write the email
              <ArrowUpRight className="w-5 h-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <p className="text-base">{`Opens your mail app with the subject “${topic.subject}”.`}</p>
          </div>
          <p className="mt-6 text-base text-ink/80">
            {'Or copy the address: '}
            <a
              href={`mailto:${EMAIL}`}
              className="font-semibold text-brand-blue underline underline-offset-4 decoration-brand-blue/40 hover:decoration-brand-blue rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              {EMAIL}
            </a>
          </p>
        </div>

        <figure className="relative min-h-[14rem] md:min-h-[22rem] lg:min-h-0 bg-night">
          <img
            src={PHOTO(1920)}
            srcSet={`${PHOTO(960)} 960w, ${PHOTO(1920)} 1920w`}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt="Fishermen in a boat on the Sea of Galilee"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-night/75 px-5 py-4 text-sm text-white/90">
            {'“Follow me, and I will make you fishers of men.” Matthew 4:19. '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Fishermen_in_boat,_Sea_of_Galilee%3F_LOC_matpc.11555.tif"
              className="underline underline-offset-2 decoration-white/40 hover:text-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Sea of Galilee, Matson Collection, c. 1898–1946
            </a>
          </figcaption>
        </figure>
      </section>
    </div>
  );
};

export default Contact;
