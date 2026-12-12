import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import MetaTags from './components/SEO/MetaTags';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import BottomNav from './components/Layout/BottomNav';
import { HeaderToneProvider } from './components/Layout/headerTone';
import Contact from './components/Layout/Contact';
import Home from './pages/Home';
import CreateQuiz from './pages/CreateQuiz';
import TakeQuiz from './pages/TakeQuiz';
import Results from './pages/Results';
import ImportResults from './pages/ImportResults';
import NotFound from './pages/NotFound';
import GamesApp from './components/games/GamesApp';

import './index.css';

function App() {
  return (
    <>
      <MetaTags 
        title="BibleQ - Create & Share Bible Quizzes | Free Bible Games"
        description="Create custom Bible quizzes and play interactive Bible games. Share with friends, family, and church groups. Perfect for Bible study."
        keywords="bible quiz, bible games, scripture, christian, bible study, church games"
      />
      <AuthProvider>
        <ToastProvider>
          <Router>
            <HeaderToneProvider>
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col">
              <Header />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/quiz" element={<TakeQuiz />} />
                  <Route path="/results" element={<Results />} />
                  <Route path="/import-results" element={<ImportResults />} />
                  <Route path="/games" element={<GamesApp />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route 
                    path="/create" 
                    element={
                      <ProtectedRoute>
                        <CreateQuiz />
                      </ProtectedRoute>
                    } 
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
              <BottomNav />
            </div>
            </HeaderToneProvider>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </>
  );
}

export default App;