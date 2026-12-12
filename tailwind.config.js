/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bible-gold': '#D4AF37',
        'bible-blue': '#1E3A8A',
        'bible-purple': '#4C1D95',
        'brand-blue': '#2E6FDB',
        'brand-violet': '#7C5CFC',
        'ink': '#1B2333',
        'slate-body': '#5B6474',
        'mist': '#DCE3F0',
        // Input borders: 3.5:1 against white, so a field never looks like plain text.
        'field': '#808A9D',
        'sky-tint-1': '#EAF4FB',
        'sky-tint-2': '#F1EAFB',
        'night': '#0E1726',
        'paper-tone': '#F4F6F9',
      },
      fontFamily: {
        'scripture': ['Georgia', 'serif'],
        'heading': ['Poppins', 'sans-serif'],
        'display': ['"EB Garamond"', 'Georgia', 'serif'],
      },
      borderRadius: {
        'btn': '10px',
      },
      boxShadow: {
        'brand': '0 6px 16px -6px rgba(46,111,219,0.4)',
      },
      /* Motion: one set of curves and moves for the whole site (see src/components/UI/motion.js).
         Entrances 200–250ms, exits 150ms, popovers start at 0.95, never from 0; no bounce on everyday UI. */
      transitionTimingFunction: {
        'out': 'cubic-bezier(0.25, 1, 0.5, 1)',
        'in': 'cubic-bezier(0.5, 0, 0.75, 0)',
        'in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      keyframes: {
        // A block unveiled from the bottom up, like a card slid out of a sleeve.
        'mask-up': {
          from: { clipPath: 'inset(100% 0 0 0 round 9999px)', transform: 'translateY(8px)' },
          to: { clipPath: 'inset(0 0 0 0 round 9999px)', transform: 'none' },
        },
        // Icon changes morph through a blur instead of a hard swap.
        'blur-in': {
          from: { opacity: '0', filter: 'blur(4px)', transform: 'scale(0.7)' },
          to: { opacity: '1', filter: 'blur(0)', transform: 'none' },
        },
        // The score takes a breath before the results: a felt "done", no bounce.
        settle: {
          '0%': { transform: 'none' },
          '45%': { transform: 'scale(1.08)' },
          '100%': { transform: 'none' },
        },
        // Results open like a lens from the score chip in the top corner.
        'wipe-in': {
          from: { clipPath: 'circle(0% at 92% 0%)' },
          to: { clipPath: 'circle(150% at 92% 0%)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'translateY(6px) scale(0.95)' },
          to: { opacity: '1', transform: 'none' },
        },
        'drop-in': {
          from: { opacity: '0', transform: 'translateY(-6px) scale(0.95)' },
          to: { opacity: '1', transform: 'none' },
        },
        'shrink-out': {
          from: { opacity: '1', transform: 'none' },
          to: { opacity: '0', transform: 'scale(0.95)' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
        // A new screen: the container moves first, its parts follow (see .stagger-in in index.css).
        'stage-in': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'none' },
        },
        // A right answer: the one place a little overshoot is welcome.
        'correct-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.045)' },
          '70%': { transform: 'scale(0.99)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'mask-up': 'mask-up 450ms cubic-bezier(0.65, 0, 0.35, 1) both',
        'blur-in': 'blur-in 220ms cubic-bezier(0.25, 1, 0.5, 1) both',
        settle: 'settle 400ms cubic-bezier(0.65, 0, 0.35, 1) both',
        'wipe-in': 'wipe-in 650ms cubic-bezier(0.65, 0, 0.35, 1) both',
        'pop-in': 'pop-in 200ms cubic-bezier(0.25, 1, 0.5, 1) both',
        'drop-in': 'drop-in 200ms cubic-bezier(0.25, 1, 0.5, 1) both',
        'shrink-out': 'shrink-out 150ms cubic-bezier(0.5, 0, 0.75, 0) both',
        'rise-in': 'rise-in 250ms cubic-bezier(0.25, 1, 0.5, 1) both',
        'stage-in': 'stage-in 300ms cubic-bezier(0.25, 1, 0.5, 1) both',
        'correct-pop': 'correct-pop 420ms cubic-bezier(0.25, 1, 0.5, 1) both',
      },
    },
  },
  plugins: [],
}
