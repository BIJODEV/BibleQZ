import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play, Check, ArrowRight } from 'lucide-react';
import Button from '../UI/Button';

const SLIDE_MS = 7000;
const IMG = (id, w) => `${process.env.PUBLIC_URL}/verses/${id}-${w}.webp`;

// Verses are KJV (public domain). Photographs: Matson Photograph Collection,
// Library of Congress, c. 1898–1946, public domain, via Wikimedia Commons.
export const VERSES = [
  {
    id: 'psalm-23',
    before: 'The LORD is my',
    answer: 'shepherd',
    after: '; I shall not want.',
    options: ['king', 'shepherd', 'light'],
    reference: 'Psalm 23:1',
    place: "Shepherds' fields, east of Bethlehem",
    alt: 'A shepherd stands beside his flock in a stony field, with the hills of Bethlehem behind.',
    position: '50% 62%',
    source: "https://commons.wikimedia.org/wiki/File:Shepherds%27_Fields_east_of_Bethlehem._LOC_matpc.05405.jpg",
  },
  {
    id: 'matthew-4',
    before: 'Follow me, and I will make you',
    answer: 'fishers',
    after: ' of men.',
    options: ['fishers', 'leaders', 'servants'],
    reference: 'Matthew 4:19',
    place: 'Fishermen on the Sea of Galilee',
    alt: 'Fishermen in a wooden boat haul their nets on the calm Sea of Galilee.',
    position: '50% 45%',
    source: 'https://commons.wikimedia.org/wiki/File:Fishermen_in_boat,_Sea_of_Galilee%3F_LOC_matpc.11555.tif',
  },
  {
    id: 'matthew-3',
    before: 'This is my beloved',
    answer: 'Son',
    after: ', in whom I am well pleased.',
    options: ['servant', 'people', 'Son'],
    reference: 'Matthew 3:17',
    place: 'The River Jordan, at the place of the baptism',
    alt: 'A rowing boat on the River Jordan between banks of dense trees.',
    position: '50% 55%',
    source: 'https://commons.wikimedia.org/wiki/File:Jordan_River._(Place_of_the_baptism)_LOC_matpc.05914.tif',
  },
  {
    id: 'luke-22',
    before: 'Nevertheless not my',
    answer: 'will',
    after: ', but thine, be done.',
    options: ['word', 'will', 'way'],
    reference: 'Luke 22:42',
    place: 'An old olive tree in the Garden of Gethsemane',
    alt: 'An ancient, gnarled olive tree in the walled Garden of Gethsemane, with flower beds around it.',
    position: '50% 40%',
    source: 'https://commons.wikimedia.org/wiki/File:Jerusalem_(El-Kouds)._Old_olive_tree_in_Garden_of_Gethsemane_LOC_matpc.06704.jpg',
  },
  {
    id: 'matthew-24',
    before: 'Heaven and earth shall pass away, but my',
    answer: 'words',
    after: ' shall not pass away.',
    options: ['words', 'kingdom', 'love'],
    reference: 'Matthew 24:35',
    place: 'Jerusalem, seen from the Mount of Olives',
    alt: 'The walled city of Jerusalem seen across the valley from the slopes of the Mount of Olives.',
    position: '50% 45%',
    source: 'https://commons.wikimedia.org/wiki/File:View_of_Jerusalem_from_the_Mount_of_Olives_LOC_matpc.15013.jpg',
  },
  {
    id: 'psalm-121',
    before: 'I will lift up mine eyes unto the',
    answer: 'hills',
    after: ', from whence cometh my help.',
    options: ['heavens', 'hills', 'mountains'],
    reference: 'Psalm 121:1',
    place: 'The hills of the Judean wilderness',
    alt: 'Folded, bare hills of the Judean wilderness under a pale sky.',
    position: '50% 50%',
    source: 'https://commons.wikimedia.org/wiki/File:Wilderness_of_Judea_from_Neby_Mousa_(i.e.,_Nebi_Musa),_close_contours_of_hills_LOC_matpc.14475.jpg',
  },
];

// Splits the text after the blank into its leading punctuation (kept on the blank's line) and the rest.
const splitAfter = (after) => {
  const m = after.match(/^(\S*)([\s\S]*)$/);
  return [m[1], m[2]];
};

const useMediaQuery = (query) => {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, [query]);
  return matches;
};

const HeroVerseSlider = ({ user }) => {
  const count = VERSES.length;
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [answers, setAnswers] = useState({});
  const [mounted, setMounted] = useState(() => new Set([0, 1]));
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  // On phones there is no pause button, so the verses change only by swiping or tapping a dot.
  const isPhone = useMediaQuery('(max-width: 767px)');
  const touchX = useRef(null);

  const paused = userPaused || hovering || keyboardFocus || tabHidden || reduced;

  const goTo = useCallback(
    (next) => {
      const i = (next + count) % count;
      setIndex(i);
      setMounted((prev) => {
        if (prev.has(i) && prev.has((i + 1) % count)) return prev;
        const s = new Set(prev);
        s.add(i);
        s.add((i + 1) % count);
        return s;
      });
    },
    [count]
  );

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  const onFocus = (e) => {
    // Pause only for keyboard focus, so a mouse click on an arrow doesn't stop the timer for good.
    if (e.target.matches?.(':focus-visible')) setKeyboardFocus(true);
  };
  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardFocus(false);
  };

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) goTo(index + (dx < 0 ? 1 : -1));
  };

  const answer = (slideIndex, choice) => {
    if (answers[slideIndex] != null) return;
    setAnswers((prev) => ({ ...prev, [slideIndex]: choice }));
    setUserPaused(true);
  };

  const current = VERSES[index];

  return (
    <>
    <section
      aria-roledescription="carousel"
      aria-label="Bible verses, each shown in the place it was spoken"
      className="relative isolate -mt-14 md:-mt-[4.5rem] overflow-hidden bg-night text-white"
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Wallpapers */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {VERSES.map((v, i) =>
          mounted.has(i) ? (
            <img
              key={v.id}
              src={IMG(v.id, 1920)}
              srcSet={`${IMG(v.id, 960)} 960w, ${IMG(v.id, 1920)} 1920w`}
              sizes="100vw"
              alt=""
              width="1920"
              height="1300"
              decoding="async"
              fetchPriority={i === 0 ? 'high' : 'low'}
              className={`absolute inset-0 h-full w-full object-cover motion-reduce:!transform-none ${
                i === index ? 'opacity-100 scale-[1.07]' : 'opacity-0 scale-100'
              }`}
              style={{
                objectPosition: v.position,
                transition: 'opacity 1200ms ease-out, transform 9000ms linear',
              }}
            />
          ) : null
        )}
        {/* Neutral scrims so white type reads on any photograph */}
        <div className="absolute inset-0 bg-gradient-to-t from-night/95 via-night/45 to-night/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-night/65 via-night/15 to-transparent" />
        {/* Darkens the top edge so the header's white links read over a bright sky */}
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-night/75 to-transparent" />
      </div>

      <div className="container mx-auto px-4 flex flex-col md:justify-end min-h-[calc(100svh-4rem)] md:min-h-[100svh] pt-[5.5rem] md:pt-[calc(4.5rem+5rem)] pb-2 md:pb-10">
        {/* Slides: stacked in one grid cell so the block keeps the tallest verse's height */}
        {/* Hovering the verse itself (not the whole wallpaper) pauses the timer while someone reads or answers */}
        <div className="grid max-w-3xl" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
          {VERSES.map((v, i) => {
            const active = i === index;
            const chosen = answers[i];
            const answered = chosen != null;
            const correct = chosen === v.answer;
            return (
              <div
                key={v.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${v.reference}`}
                aria-hidden={!active}
                className={`[grid-area:1/1] max-w-3xl transition-all motion-reduce:transition-none ${
                  active
                    ? 'visible opacity-100 translate-y-0 duration-700 delay-300'
                    : 'invisible opacity-0 translate-y-4 duration-300'
                }`}
              >
                <blockquote className="font-display text-[clamp(2.1rem,1.2rem+2.8vw,3.6rem)] leading-[1.06] tracking-[-0.01em] text-white [text-wrap:balance]">
                  <span aria-hidden="true">&ldquo;</span>
                  {v.before}{' '}
                  <span className="whitespace-nowrap">
                    <span
                      className={`inline-block min-w-[3.2ch] border-b-2 text-center transition-colors duration-500 ${
                        answered ? 'border-white/80' : 'border-white/60'
                      }`}
                    >
                      {answered ? (
                        <span className="italic">{v.answer}</span>
                      ) : (
                        <>
                          <span aria-hidden="true">&nbsp;</span>
                          <span className="sr-only">blank</span>
                        </>
                      )}
                    </span>
                    {splitAfter(v.after)[0]}
                  </span>
                  {splitAfter(v.after)[1]}
                  <span aria-hidden="true">&rdquo;</span>
                </blockquote>
                <p className="mt-2 md:mt-4 text-sm md:text-lg text-white/85">
                  <cite className="not-italic font-semibold text-white">{v.reference}</cite>
                  <span aria-hidden="true"> · </span>
                  <span className="max-md:hidden">{v.place}</span>
                  <span className="md:hidden">{answered ? 'swipe for the next verse' : 'tap the missing word'}</span>
                </p>

                {/* Finish the verse */}
                <div className="mt-4 md:mt-6" role="group" aria-label={`Finish the verse: ${v.reference}`}>
                  <p className="text-base text-white/85 mb-3 max-md:sr-only">Finish the verse</p>
                  <div className="flex flex-wrap gap-2">
                    {v.options.map((opt) => {
                      const isAnswer = opt === v.answer;
                      const isChosen = opt === chosen;
                      let tone = 'bg-white/10 text-white hover:bg-white/20';
                      if (answered && isAnswer) tone = 'bg-white text-night';
                      else if (answered && isChosen) tone = 'bg-white/10 text-white/60 line-through';
                      else if (answered) tone = 'bg-white/5 text-white/50';
                      return (
                        <button
                          key={opt}
                          type="button"
                          tabIndex={active ? 0 : -1}
                          disabled={answered}
                          aria-pressed={isChosen}
                          onClick={() => answer(i, opt)}
                          className={`min-h-[44px] px-5 rounded-full text-base font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night disabled:cursor-default ${tone}`}
                        >
                          {answered && isAnswer && <Check className="inline w-4 h-4 mr-1.5 -mt-0.5" aria-hidden="true" />}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <div className="min-h-[2.75rem] mt-3" aria-live="polite">
                    {answered && (
                      <p className="text-base text-white">
                        {correct ? 'Right.' : `It’s “${v.answer}”.`}{' '}
                        <Link
                          to="/create"
                          tabIndex={active ? 0 : -1}
                          className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
                        >
                          Make a quiz like this for your group
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Title, actions and controls */}
        <div className="mt-auto pt-4 md:mt-12 md:pt-0 grid gap-2 md:gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h1 className="text-2xl md:text-[2rem] font-semibold leading-tight max-w-[26ch]">
              BibleQ: Bible quizzes your group answers from one link
            </h1>
            <div className="mt-4 md:mt-5 flex flex-col md:flex-row md:flex-wrap gap-3">
              <Button as={Link} to="/create" size="lg" className="min-h-[52px] md:min-h-[48px] !shadow-none">
                {user ? 'Create a quiz' : 'Create a free quiz'}
              </Button>
              <Button as={Link} to="/games" variant="outline-inverse" size="lg" className="min-h-[48px] !shadow-none max-md:!hidden">
                Play Bible games
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start md:gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous verse"
              className="w-11 h-11 hidden md:inline-flex items-center justify-center rounded-full text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center">
              {VERSES.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show ${v.reference}`}
                  aria-current={i === index ? 'true' : undefined}
                  className="group px-1 py-5 md:py-4 focus-visible:outline-none"
                >
                  <span className={`block h-1 ${i === index ? 'w-6' : 'w-4'} md:w-10 rounded-full bg-white/30 overflow-hidden group-hover:bg-white/50 group-focus-visible:ring-2 group-focus-visible:ring-white`}>
                    {i < index && <span className="block h-full w-full bg-white max-md:hidden" />}
                    {i === index && (
                      <span
                        key={`fill-${index}`}
                        className="block h-full w-full bg-white origin-left"
                        style={
                          reduced || isPhone
                            ? undefined
                            : {
                                animation: `verse-progress ${SLIDE_MS}ms linear forwards`,
                                animationPlayState: paused ? 'paused' : 'running',
                              }
                        }
                        onAnimationEnd={(e) => {
                          if (e.target === e.currentTarget) goTo(index + 1);
                        }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next verse"
              className="w-11 h-11 hidden md:inline-flex items-center justify-center rounded-full text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            {!reduced && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? 'Play verses' : 'Pause verses'}
                className="w-11 h-11 hidden md:inline-flex items-center justify-center rounded-full text-white hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {userPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        <p className="mt-6 text-[13px] text-white/70 max-md:hidden">
          Photograph:{' '}
          <a
            href={current.source}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 decoration-white/40 hover:text-white"
          >
            {current.place}, Matson Collection, c. 1898–1946
          </a>
          . Public domain, via Wikimedia Commons.
        </p>
      </div>
    </section>
    {/* On phones the credit sits under the picture, leaving the first screen to the verse and the button. */}
    <p className="bg-night px-4 py-3 text-[13px] text-white/70 md:hidden">
          Photograph:{' '}
          <a
            href={current.source}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 decoration-white/40 hover:text-white"
          >
            {current.place}, Matson Collection, c. 1898–1946
          </a>
          . Public domain, via Wikimedia Commons.
    </p>
    </>
  );
};

export default HeroVerseSlider;
