import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePresence, stagger } from '../UI/motion';
import { HeaderToneContext, ROUTE_TONES } from './headerTone';

const NAV_LINKS = [
  { to: '/games', label: 'Games' },
  { to: '/contact', label: 'Contact' },
];

const KYC_URL = 'https://knowurchurch.com';

/* Colours for each tone. `solid` is the header once the page has scrolled (or the phone menu is open). */
const TONES = {
  overlay: {
    top: 'bg-transparent text-white',
    solid: 'bg-night text-white',
    link: 'text-white/85 hover:text-white',
    active: 'text-white',
    quiet: 'text-white/70 hover:text-white',
    button: 'bg-white text-night hover:bg-white/90',
    ring: 'focus-visible:ring-white',
  },
  dark: {
    top: 'bg-night text-white',
    solid: 'bg-night text-white',
    link: 'text-white/85 hover:text-white',
    active: 'text-white',
    quiet: 'text-white/70 hover:text-white',
    button: 'bg-white text-night hover:bg-white/90',
    ring: 'focus-visible:ring-white',
  },
  light: {
    top: 'bg-white text-ink',
    solid: 'bg-white text-ink',
    link: 'text-ink/75 hover:text-ink',
    active: 'text-ink',
    quiet: 'text-ink/60 hover:text-ink',
    button: 'bg-ink text-white hover:bg-night',
    ring: 'focus-visible:ring-brand-blue',
  },
};

// The game setup screens open on paper-tone, not white.
TONES.paper = { ...TONES.light, top: 'bg-paper-tone text-ink', solid: 'bg-paper-tone text-ink' };

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [toggled, setToggled] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = usePresence(isMenuOpen);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const { override } = useContext(HeaderToneContext);

  const toneName = override || ROUTE_TONES[pathname.replace(/\/+$/, '') || '/'] || 'light';
  const tone = TONES[toneName];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // A new page starts with the menu closed.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  };

  const solid = scrolled || isMenuOpen;
  const focus = `focus-visible:outline-none focus-visible:ring-2 ${tone.ring}`;

  const navLinkClass = ({ isActive }) =>
    `rounded-btn py-2 text-base font-medium transition-colors duration-200 ${focus} ${
      isActive ? `${tone.active} underline decoration-2 underline-offset-[10px]` : tone.link
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block animate-rise-in motion-reduce:animate-none rounded-btn py-2 font-display text-2xl leading-tight ${focus} ${
      isActive ? tone.active : tone.link
    }`;

  const displayName = user?.displayName || user?.phoneNumber || user?.email || 'Leader';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ease-out ${solid ? tone.solid : tone.top}`}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-14 md:h-[4.5rem] items-center justify-between gap-6">
          <Link to="/" className={`rounded-btn font-display text-2xl md:text-[2rem] font-semibold leading-none ${focus}`}>
            BibleQ
          </Link>

          {/* Desktop */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
            <a
              href={KYC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded-btn py-2 text-base font-medium transition-colors duration-200 ${tone.quiet} ${focus}`}
            >
              Know Your Church
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>

            {user && (
              <span className="flex items-center gap-3">
                <span className={`max-w-[10rem] truncate text-sm ${tone.quiet}`} title={displayName}>
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`inline-flex items-center gap-1.5 rounded-btn py-2 text-sm font-medium transition-colors duration-200 ${tone.quiet} ${focus}`}
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Sign out
                </button>
              </span>
            )}

            <Link
              to="/create"
              className={`inline-flex min-h-[44px] items-center rounded-full px-6 text-base font-semibold transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 ${tone.button} ${focus} focus-visible:ring-offset-2 focus-visible:ring-offset-transparent`}
            >
              Create a quiz
            </Link>
          </nav>

          {/* Phone menu button */}
          <button
            type="button"
            className={`md:hidden -mr-2 p-2 rounded-btn ${focus}`}
            onClick={() => {
              setToggled(true);
              setIsMenuOpen(!isMenuOpen);
            }}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span
              key={isMenuOpen ? 'close' : 'open'}
              className={`block ${toggled ? 'animate-pop-in motion-reduce:animate-none' : ''}`}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </span>
          </button>
        </div>

        {/* Phone menu */}
        {menu.mounted && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className={`md:hidden absolute inset-x-0 top-full px-4 pb-6 pt-2 origin-top motion-reduce:animate-none ${tone.solid} ${
              menu.leaving ? 'animate-shrink-out pointer-events-none' : 'animate-drop-in'
            }`}
          >
            {[{ to: '/', label: 'Home', end: true }, ...NAV_LINKS].map((link, i) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                style={stagger(i, 40)}
                className={mobileLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href={KYC_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={stagger(3, 40)}
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center gap-2 animate-rise-in motion-reduce:animate-none rounded-btn py-3 text-base font-medium ${tone.quiet} ${focus}`}
            >
              Know Your Church
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>

            <div
              className="mt-4 flex flex-wrap items-center gap-4 animate-rise-in motion-reduce:animate-none"
              style={stagger(4, 40)}
            >
              <Link
                to="/create"
                onClick={() => setIsMenuOpen(false)}
                className={`inline-flex min-h-[48px] items-center rounded-full px-7 text-base font-semibold ${tone.button} ${focus}`}
              >
                Create a quiz
              </Link>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`inline-flex items-center gap-1.5 rounded-btn py-2 text-base font-medium ${tone.quiet} ${focus}`}
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Sign out
                </button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
