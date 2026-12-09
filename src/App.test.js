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
  }),
  { virtual: true }
);

test('renders BibleQ header and home hero content', () => {
  render(<App />);
  expect(screen.getByText(/Welcome to/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /get started free/i })).toBeInTheDocument();
});
