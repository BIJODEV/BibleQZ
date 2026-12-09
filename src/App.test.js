import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./firebase/config', () => ({
  auth: {},
  db: {},
}));

jest.mock('./contexts/AuthContext', () => ({
  AuthProvider: ({ children }) => <>{children}</>,
  useAuth: () => ({ user: null, loading: false, logout: jest.fn() }),
}));

jest.mock(
  'react-router-dom',
  () => ({
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ path, element }) => (path === '/' ? element : null),
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    NavLink: ({ to, children, className, end, ...props }) => (
      <a
        href={to}
        className={typeof className === 'function' ? className({ isActive: to === '/' }) : className}
        {...props}
      >
        {children}
      </a>
    ),
    useSearchParams: () => [new URLSearchParams(), jest.fn()],
    useLocation: () => ({ pathname: '/' }),
  }),
  { virtual: true }
);

test('renders BibleQ header and home hero content', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { level: 1, name: /bible quizzes your group answers from one link/i })
  ).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /create a free quiz/i }).length).toBeGreaterThan(0);
  expect(screen.getByRole('button', { name: /pause verses/i })).toBeInTheDocument();
});
