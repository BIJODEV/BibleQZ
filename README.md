# BibleQz

BibleQz is a Bible quiz web app where users can create custom quizzes, share them, and take quizzes created by others. It also includes a set of standalone Bible-themed games (Old/New Testament, Who Am I, scrambled words, timeline, emoji parables, in English and Malayalam).

Built as a single-page React app and deployed on Firebase Hosting.

## Stack
- **Frontend:** React 19, React Router 7, Tailwind CSS
- **Backend/Data:** Firebase (Firestore + Auth, Google sign-in)
- **Icons:** lucide-react
- **SEO:** react-helmet, custom prerendering (`scripts/prerender.js`) for static meta tags on build
- **Testing:** React Testing Library / Jest (via react-scripts)

## Available Scripts

In the project directory, you can run:

### `npm install`
Installs dependencies.

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

### `npm test`
Launches the test runner in interactive watch mode.

### `npm run build`
Builds the app for production to the `build` folder, then runs `scripts/prerender.js` to generate prerendered HTML for SEO.

### `npm run eject`
Ejects the Create React App configuration. One-way operation — avoid unless necessary.

## Deployment
Deployed via `firebase deploy` to Firebase Hosting. There is no staging environment — the `main` branch is production, so all changes should be treated as live.

## Project Structure
```
src/
  components/
    Auth/         Login, ProtectedRoute
    Layout/       Header, Footer, Contact
    Quiz/         Quiz creation, taking, results, history
    UI/            Shared primitives (Button, Input) — reference for styling new components
    SEO/           MetaTags
    games/         Standalone Bible games app
    promotions/    Cross-promotion banners (e.g. KnowMyChurchPromo)
  pages/           Route-level views (Home, CreateQuiz, TakeQuiz, Results, ImportResults)
  contexts/        AuthContext (Firebase Auth state)
  firebase/        Firebase config/init
  data/games/      Static game datasets (English & Malayalam)
  utils/           Firestore quiz helpers, quiz link encoding/decoding
```

## Recent Updates
- Restyled the app with a "Modern Sky" design system: new Tailwind tokens, Poppins/Inter fonts, and lucide-react icons across Header, Footer, Home, and Login/Auth screens.
- Added shared `Button` and `Input` UI primitives under `src/components/UI` as the reference styling for new components.
- Reworked quiz creation/taking UI and fixed regressions in quiz logic and `Button`/`Input` imports.
- Rebuilt the Games section (`src/components/games`) with updated UI and additional datasets (timeline, emoji parables, scrambled words).
- Added a cross-promotion section and header link for [knowurchurch.com](https://knowurchurch.com).

## Known Fragile Areas
- Quiz scoring/results logic is tightly coupled to the Firestore schema — verify data shape carefully when editing `utils/firebaseQuiz.js` or the Quiz results components.
- The prerender step (`scripts/prerender.js`) runs as part of `npm run build`; changes to routes or SEO meta tags should be verified against it.

## Learn More
This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app). See the [CRA documentation](https://facebook.github.io/create-react-app/docs/getting-started) for details on the underlying build tooling.
