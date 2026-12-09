import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MetaTags from '../components/SEO/MetaTags';
import Button from '../components/UI/Button';
import HeroVerseSlider from '../components/Home/HeroVerseSlider';
import KnowMyChurchPromo from '../components/promotions/KnowMyChurchPromo';
import {
  HelpCircle,
  Shuffle,
  UserSquare2,
  ListOrdered,
  Hourglass,
  SmilePlus,
  ArrowRight,
} from 'lucide-react';

const QUIZ_POINTS = [
  { title: 'Two to four options', desc: 'Multiple choice, with the right answer marked by you.' },
  { title: 'An explanation per question', desc: 'Shown after each answer, so the quiz teaches as well as tests.' },
  { title: 'Live results', desc: 'Scores appear as people finish, ranked for you.' },
  { title: 'Every quiz kept', desc: 'Come back to past quizzes and their results at any time.' },
];

const STEPS = [
  {
    line: 'Write the questions.',
    desc: 'Add the Bible passage, two to four options and the right answer. An explanation is optional.',
  },
  {
    line: 'Share one link.',
    desc: 'Paste it into WhatsApp, an email or the projector screen. Nobody answering needs an account.',
  },
  {
    line: 'Watch the answers arrive.',
    desc: 'Scores update as people finish, and every result stays in your history.',
  },
];

const MINISTRIES = [
  { name: 'Sunday sermons', desc: 'Ten questions after the message, while it is still fresh.' },
  { name: 'Small groups', desc: 'Give the quiet members a way in to the discussion.' },
  { name: 'Bible studies', desc: 'Check what stuck before you move to the next chapter.' },
  { name: 'Sunday school', desc: 'Short, friendly questions children can answer on a parent’s phone.' },
  { name: 'Youth ministry', desc: 'Pair a quiz with a game night and let the teams compete.' },
  { name: 'Online church', desc: 'Share the link in the chat during a live stream.' },
];

const GAMES = [
  { name: 'Bible Quiz', desc: 'Test knowledge', icon: HelpCircle, color: 'bg-brand-blue' },
  { name: 'Scrambled', desc: 'Unscramble books', icon: Shuffle, color: 'bg-emerald-600' },
  { name: 'Who Am I?', desc: 'Guess characters', icon: UserSquare2, color: 'bg-amber-500' },
  { name: 'Book Order', desc: 'Put books in order', icon: ListOrdered, color: 'bg-purple-600' },
  { name: 'Timeline', desc: 'Chronological order', icon: Hourglass, color: 'bg-indigo-600' },
  { name: 'Emoji Parables', desc: 'Guess from emojis', icon: SmilePlus, color: 'bg-rose-600' },
];

// Adds .is-visible to every .reveal element inside the ref once it scrolls into view.
const useReveal = () => {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const els = Array.from(root.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
};

const delay = (ms) => ({ transitionDelay: `${ms}ms` });

/* A still of the screen a group member sees after opening the link, plus the leader's live results. */
const QuizScreenFragment = () => (
  <div data-ui className="relative" aria-hidden="true">
    <div className="bg-white rounded-2xl border border-mist p-5 sm:p-7 md:mr-16">
      <div className="flex justify-between text-sm text-slate-body mb-2">
        <span>Question 3 of 10</span>
        <span>30% Complete</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden mb-6">
        <div className="bg-brand-blue h-2.5 rounded-full w-[30%]" />
      </div>
      <p className="text-xl sm:text-2xl font-heading font-bold text-ink mb-3 leading-tight">
        Who was thrown into the den of lions?
      </p>
      <div className="text-sm font-medium text-slate-body bg-slate-50 border border-mist inline-flex px-4 py-1.5 rounded-full mb-6">
        Bible Passage: Daniel 6
      </div>
      <div className="space-y-3">
        {['Joseph', 'Daniel', 'Jonah', 'Elijah'].map((opt, i) => {
          const selected = i === 1;
          return (
            <div
              key={opt}
              className={`w-full p-3.5 rounded-xl border-2 flex items-center gap-4 ${
                selected ? 'border-brand-blue bg-brand-blue/5 text-brand-blue' : 'border-mist text-ink'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-heading font-semibold text-sm ${
                  selected ? 'border-brand-blue bg-brand-blue text-white' : 'border-mist text-slate-body'
                }`}
              >
                {'ABCD'[i]}
              </span>
              <span className={`text-base ${selected ? 'font-medium' : ''}`}>{opt}</span>
            </div>
          );
        })}
      </div>
    </div>

    <div className="bg-white rounded-2xl border border-mist shadow-xl p-5 w-[17rem] mt-4 md:mt-0 md:absolute md:-right-2 md:-bottom-10">
      <p className="text-sm font-semibold text-ink mb-3">Live results · Youth group</p>
      <table className="w-full text-sm">
        <tbody>
          {[
            ['Anna', '9/10'],
            ['Samuel', '8/10'],
            ['Grace', '8/10'],
            ['Joel', '7/10'],
          ].map(([name, score]) => (
            <tr key={name} className="border-t border-mist">
              <td className="py-2 text-ink">{name}</td>
              <td className="py-2 text-right font-semibold text-brand-blue">{score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const Home = () => {
  const { user } = useAuth();
  const pageRef = useReveal();

  return (
    <div ref={pageRef} className="bg-white text-ink">
      <MetaTags
        title="BibleQ - Create Interactive Bible Quizzes for Your Group"
        description="Free Bible quiz creator for churches and study groups. Create, share, and track results in real-time. No login required for participants."
        keywords="bible quiz, bible study, christian education, sunday school, bible meditation, quiz creator"
      />

      <HeroVerseSlider user={user} />

      {/* What the group sees */}
      <section className="py-24 md:py-36">
        <div className="container mx-auto px-4 grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 className="reveal font-display text-4xl md:text-6xl leading-[1.02] tracking-[-0.01em] text-ink">
              One link. Every phone in the room.
            </h2>
            <p className="reveal mt-6 text-lg md:text-xl leading-relaxed text-ink" style={delay(80)}>
              Write a multiple-choice quiz on the passage you are teaching, then share a single link.
              Your group answers on their own phones, and you see every score as it comes in.
            </p>
            <ul className="mt-10 space-y-5">
              {QUIZ_POINTS.map((p, i) => (
                <li key={p.title} className="reveal text-[17px] leading-relaxed" style={delay(160 + i * 70)}>
                  <span className="font-semibold text-ink">{p.title}.</span>{' '}
                  <span className="text-ink/80">{p.desc}</span>
                </li>
              ))}
            </ul>
            <div className="reveal mt-10" style={delay(460)}>
              <Button as={Link} to="/create" size="lg" className="!shadow-none">
                {user ? 'Create a quiz' : 'Create a free quiz'}
                <ArrowRight className="w-4 h-4" />
              </Button>
              {user && (
                <Link
                  to="/create?tab=history"
                  className="ml-5 font-semibold text-brand-blue underline underline-offset-4 decoration-brand-blue/30 hover:decoration-brand-blue"
                >
                  Your quiz history
                </Link>
              )}
            </div>
          </div>
          <div className="reveal lg:col-span-7 lg:pl-8 md:pb-10" style={delay(120)}>
            <div className="bg-paper-tone rounded-3xl p-5 sm:p-10">
              <QuizScreenFragment />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-paper-tone py-24 md:py-36">
        <div className="container mx-auto px-4">
          <h2 className="sr-only">How it works</h2>
          <ol className="space-y-14 md:space-y-16">
            {STEPS.map((s, i) => (
              <li
                key={s.line}
                className={`reveal ${i === 1 ? 'md:ml-[16.66%]' : ''} ${i === 2 ? 'md:ml-[33.33%]' : ''}`}
                style={delay(i * 90)}
              >
                <h3
                  className={`font-display text-[2.4rem] md:text-7xl leading-none tracking-[-0.015em] ${
                    i === 2 ? 'text-brand-blue' : 'text-ink'
                  }`}
                >
                  {s.line}
                </h3>
                <p className="mt-4 text-lg leading-relaxed text-ink/85 max-w-[38ch]">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* For every gathering */}
      <section className="py-24 md:py-36">
        <div className="container mx-auto px-4 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="reveal font-display text-4xl md:text-6xl leading-[1.02] tracking-[-0.01em] lg:sticky lg:top-28">
              For every gathering
            </h2>
          </div>
          <ul className="lg:col-span-8 grid gap-x-12 gap-y-12 sm:grid-cols-2">
            {MINISTRIES.map((m, i) => (
              <li key={m.name} className="reveal" style={delay((i % 2) * 90)}>
                <h3 className="font-display text-3xl md:text-[2.5rem] leading-tight text-ink">{m.name}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-ink/85">{m.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bible games */}
      <section className="bg-night text-white py-24 md:py-36">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-14 md:mb-20">
            <h2 className="reveal lg:col-span-6 font-display text-4xl md:text-6xl leading-[1.02] tracking-[-0.01em]">
              Six Bible games for youth night
            </h2>
            <div className="reveal lg:col-span-5 lg:col-start-8" style={delay(90)}>
              <p className="text-lg leading-relaxed text-white/90">
                Play on your own, or split the room into Team A and Team B and keep score on the big screen.
              </p>
              <Link
                to="/games"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4 decoration-white/40 hover:decoration-white"
              >
                Open the games <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {GAMES.map((g, i) => (
              <li key={g.name} className="reveal" style={delay(i * 60)}>
                <Link
                  to="/games"
                  className={`${g.color} group flex flex-col justify-between h-40 md:h-56 rounded-2xl p-5 md:p-7 text-white transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-night`}
                >
                  <g.icon className="w-8 h-8 md:w-10 md:h-10" aria-hidden="true" />
                  <span>
                    <span className="block text-xl md:text-3xl font-bold tracking-[-0.01em] leading-tight">{g.name}</span>
                    <span className="block mt-1 text-sm md:text-base text-white/90">{g.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Know Your Church */}
      <KnowMyChurchPromo />

      {/* Closing choice */}
      <section className="bg-white py-24 md:py-36">
        <div className="container mx-auto px-4 text-center">
          <h2 className="reveal font-display text-5xl md:text-7xl leading-[1.02] tracking-[-0.015em] max-w-[16ch] mx-auto text-ink">
            Create a quiz, or play a game?
          </h2>
          <div className="reveal mt-10 flex flex-col sm:flex-row items-center justify-center gap-4" style={delay(90)}>
            <Button as={Link} to="/create" size="lg" className="min-w-[12rem] !shadow-none">
              Create a quiz
            </Button>
            <span className="text-ink/70">or</span>
            <Button as={Link} to="/games" variant="secondary" size="lg" className="min-w-[12rem] border-ink/20">
              Play a game
            </Button>
          </div>
          <p className="reveal mt-6 text-base text-ink/80" style={delay(160)}>
            Free for leaders. Nobody answering needs an account.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
