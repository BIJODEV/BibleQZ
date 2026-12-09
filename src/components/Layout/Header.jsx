import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Church, Menu, X, ExternalLink, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePresence, stagger } from '../UI/motion';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/create', label: 'Create Quiz' },
  { to: '/games', label: 'Games' },
  { to: '/contact', label: 'Contact' },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const menu = usePresence(isMenuOpen);
  const [toggled, setToggled] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-btn text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
      isActive
        ? 'bg-white/20 text-white font-semibold'
        : 'text-blue-100 hover:text-white hover:bg-white/10'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block animate-rise-in motion-reduce:animate-none px-3 py-2.5 rounded-btn font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
      isActive
        ? 'bg-white/20 text-white font-semibold'
        : 'text-blue-100 hover:text-white hover:bg-white/10'
    }`;

  const displayName = user?.displayName || user?.phoneNumber || user?.email || 'Leader';

  return (
    <header className="bg-brand-blue text-white shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4 py-3.5">
        <div className="flex justify-between items-center gap-4">
          <Link
            to="/"
            className="flex items-center space-x-3 rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div className="bg-brand-violet p-2 rounded-btn shadow-sm">
              <Church className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="block text-xl sm:text-2xl font-heading font-bold leading-tight">
                BibleQ
              </span>
              <p className="text-xs sm:text-sm text-blue-100">Meditate • Learn • Grow</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex space-x-2 lg:space-x-3 items-center">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}

            <a
              href="https://knowurchurch.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 bg-[#C9A15A] text-[#141F38] px-3 py-1.5 rounded-full text-sm font-semibold hover:bg-[#D4AC66] transition-colors ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Know Your Church
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {user && (
              <div className="flex items-center gap-2 pl-3 ml-1 border-l border-white/20">
                <span
                  className="inline-flex items-center gap-1.5 text-xs text-blue-100 max-w-[140px] truncate"
                  title={displayName}
                >
                  <User className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{displayName}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-btn text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-btn hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            onClick={() => {
              setToggled(true);
              setIsMenuOpen(!isMenuOpen);
            }}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span key={isMenuOpen ? 'close' : 'open'} className={`block ${toggled ? 'animate-pop-in motion-reduce:animate-none' : ''}`}>
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </span>
          </button>
        </div>

        {/* Mobile Navigation */}
        {menu.mounted && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className={`md:hidden mt-3 space-y-1 border-t border-white/20 pt-3 origin-top motion-reduce:animate-none ${
              menu.leaving ? 'animate-shrink-out pointer-events-none' : 'animate-drop-in'
            }`}
          >
            {NAV_LINKS.map((link, i) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                style={stagger(i, 40)}
                className={mobileNavLinkClass}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}

            <div
              className="pt-2 flex flex-wrap items-center justify-between gap-3 animate-rise-in motion-reduce:animate-none"
              style={stagger(NAV_LINKS.length, 40)}
            >
              <a
                href="https://knowurchurch.com"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex items-center gap-1 bg-[#C9A15A] text-[#141F38] px-3.5 py-1.5 rounded-full text-sm font-semibold hover:bg-[#D4AC66] transition-colors"
              >
                Know Your Church
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-btn text-sm font-medium bg-white/15 hover:bg-white/25 text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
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
