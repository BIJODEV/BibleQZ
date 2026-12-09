import React, { useState, useEffect } from 'react';
import { Library, BookOpen, Languages, Landmark, Church, Trophy, PartyPopper, ChevronLeft, ChevronRight } from 'lucide-react';
import { bibleBooks, bibleBooksMalayalam } from '../../../data/games/bibleBooksData';

const BibleBookOrder = ({ onBack, teamMode, teams, setTeams, currentTeam, setCurrentTeam }) => {
  const [gamePhase, setGamePhase] = useState('language');
  const [language, setLanguage] = useState('english');
  const [testament, setTestament] = useState('oldTestament');
  const [books, setBooks] = useState([]);
  const [shuffledBooks, setShuffledBooks] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [round, setRound] = useState(1);
  const [totalRounds] = useState(5);
  const [timer, setTimer] = useState(60);
  const [showCorrect, setShowCorrect] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [pointsEarned, setPointsEarned] = useState(0);

  const getBookSet = (testamentType = testament) => {
    const bookData = language === 'malayalam' ? bibleBooksMalayalam : bibleBooks;
    return bookData[testamentType];
  };

  const selectLanguage = (lang) => {
    setLanguage(lang);
    setGamePhase('testament');
  };

  const selectTestament = (test) => {
    setTestament(test);
    startNewRound(test);
    setGamePhase('playing');
  };

  const startNewRound = (testamentType = testament) => {
    const bookSet = getBookSet(testamentType );
    const startIndex = Math.floor(Math.random() * (bookSet.length - 6));
    const correctBooks = bookSet.slice(startIndex, startIndex + 6);
    
    setBooks(correctBooks);
    setShuffledBooks([...correctBooks].sort(() => Math.random() - 0.5));
    setSelectedIndex(null);
    setFeedbackError('');
    setTimer(60);
    setShowCorrect(false);
  };

  const checkOrder = () => {
    const isCorrect = shuffledBooks.every((book, index) => book === books[index]);

    if (isCorrect) {
      setFeedbackError('');
      const points = 20 + Math.max(0, timer * 1);
      setPointsEarned(points);
      setShowCorrect(true);

      setTimeout(() => {
        if (teamMode) {
          setTeams(prev => ({
            ...prev,
            [currentTeam]: prev[currentTeam] + points
          }));
          setCurrentTeam(currentTeam === 'teamA' ? 'teamB' : 'teamA');
        } else {
          setScore(score + points);
        }

        if (round < totalRounds) {
          setRound(round + 1);
          startNewRound();
        } else {
          setGameOver(true);
        }
      }, 2000);
    } else {
      setFeedbackError("Not quite right! Swap or reorder the books and try again.");
    }
  };

  const moveBook = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= shuffledBooks.length || fromIndex === toIndex) return;
    const newBooks = [...shuffledBooks];
    const [movedBook] = newBooks.splice(fromIndex, 1);
    newBooks.splice(toIndex, 0, movedBook);
    setShuffledBooks(newBooks);
    setFeedbackError('');
  };

  const handleCardTap = (index) => {
    if (selectedIndex === null) {
      setSelectedIndex(index);
    } else if (selectedIndex === index) {
      setSelectedIndex(null);
    } else {
      const newBooks = [...shuffledBooks];
      [newBooks[selectedIndex], newBooks[index]] = [newBooks[index], newBooks[selectedIndex]];
      setShuffledBooks(newBooks);
      setSelectedIndex(null);
      setFeedbackError('');
    }
  };

  useEffect(() => {
    if (gamePhase === 'playing' && timer > 0 && !gameOver && !showCorrect) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    } else if (timer === 0 && !gameOver && !showCorrect) {
      if (round < totalRounds) {
        setRound(round + 1);
        startNewRound();
      } else {
        setGameOver(true);
      }
    }
  }, [timer, gamePhase, gameOver, showCorrect,round, totalRounds]);

  // Language Selection
  if (gamePhase === 'language') {
    return (
      <div className="bg-white rounded-2xl border border-mist shadow-sm p-4 sm:p-6 md:p-8 max-w-md mx-3 sm:mx-auto my-2 sm:my-4">
        <div className="text-center mb-6 sm:mb-8">
          <Library className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 mb-3 sm:mb-4 mx-auto text-brand-blue" />
          <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-ink mb-3 sm:mb-4">Bible Book Order</h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-body">Arrange Bible books in correct order</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          <button onClick={() => selectLanguage('english')} className="bg-blue-500 hover:bg-blue-600 text-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
            <Languages className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 mb-2 mx-auto" />
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2">English</h2>
          </button>
          <button onClick={() => selectLanguage('malayalam')} className="bg-green-500 hover:bg-green-600 text-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
            <Languages className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 mb-2 mx-auto" />
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2">Malayalam</h2>
          </button>
        </div>

        <button onClick={onBack} className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2.5 sm:py-3 px-4 rounded-lg font-semibold text-sm sm:text-base">
          Back to Menu
        </button>
      </div>
    );
  }

  // Testament Selection
  if (gamePhase === 'testament') {
    return (
      <div className="bg-white rounded-2xl border border-mist shadow-sm p-4 sm:p-6 md:p-8 max-w-md mx-3 sm:mx-auto my-2 sm:my-4">
        <div className="text-center mb-6 sm:mb-8">
          <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 mb-3 sm:mb-4 mx-auto text-brand-blue" />
          <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-ink mb-3 sm:mb-4">Select Testament</h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-body">Choose which testament to practice</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
          <button onClick={() => selectTestament('oldTestament')} className="bg-orange-500 hover:bg-orange-600 text-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
            <Landmark className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 mb-2 mx-auto" />
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2">Old Testament</h2>
            <p className="text-orange-100 text-xs sm:text-sm md:text-base">39 Books</p>
          </button>
          <button onClick={() => selectTestament('newTestament')} className="bg-purple-500 hover:bg-purple-600 text-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg transition-all duration-300">
            <Church className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 mb-2 mx-auto" />
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2">New Testament</h2>
            <p className="text-purple-100 text-xs sm:text-sm md:text-base">27 Books</p>
          </button>
        </div>

        <button onClick={() => setGamePhase('language')} className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2.5 sm:py-3 px-4 rounded-lg font-semibold text-sm sm:text-base">
          Back to Language
        </button>
      </div>
    );
  }

  // Game Over
  if (gameOver) {
    return (
      <div className="bg-white rounded-2xl border border-mist shadow-sm p-4 sm:p-6 md:p-8 max-w-2xl mx-3 sm:mx-4 md:mx-auto my-2 sm:my-4">
        <div className="text-center">
          <Trophy className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 mb-4 mx-auto text-brand-blue" />
          <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-ink mb-6">Game Complete!</h2>
          <p className="text-lg sm:text-xl md:text-2xl text-gray-700 mb-6">
            Final Score: <span className="font-bold text-blue-600">{teamMode ? teams[currentTeam] : score}</span>
          </p>
          <div className="space-y-3 sm:space-y-4">
            <button onClick={() => { setGameOver(false); setRound(1); setScore(0); setGamePhase('language'); }} className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2.5 sm:py-3 px-4 rounded-lg font-semibold text-sm sm:text-base">
              Play Again
            </button>
            <button onClick={onBack} className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2.5 sm:py-3 px-4 rounded-lg font-semibold text-sm sm:text-base">
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Playing Phase
  return (
    <div className="bg-white rounded-2xl border border-mist shadow-sm p-4 sm:p-6 max-w-4xl mx-3 sm:mx-4 md:mx-auto my-2 sm:my-4">
      <div className="flex justify-between items-start sm:items-center mb-4 sm:mb-6">
        <button onClick={() => setGamePhase('testament')} className="text-gray-500 hover:text-gray-700 font-semibold text-sm sm:text-base flex items-center">
          ← <span className="hidden xs:inline ml-1">Back</span>
        </button>
        <div className="text-right">
          <div className="text-xl sm:text-2xl font-bold text-red-500">{timer}s</div>
          <div className="text-xs sm:text-sm text-gray-500">Round {round} of {totalRounds}</div>
          {teamMode && (
            <div className={`text-xs sm:text-sm font-semibold mt-1 ${currentTeam === 'teamA' ? 'text-blue-600' : 'text-red-600'}`}>
              {currentTeam === 'teamA' ? "Team A's Turn" : "Team B's Turn"}
            </div>
          )}
        </div>
      </div>

      {/* Correct Answer Feedback */}
      {showCorrect && (
        <div className="mb-6 bg-green-50 border-2 border-green-200 rounded-lg sm:rounded-xl p-4 sm:p-6 text-center">
          <PartyPopper className="w-8 h-8 sm:w-9 sm:h-9 mb-2 mx-auto text-green-600" />
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-green-800 mb-2">Perfect Order!</h3>
          <p className="text-green-700 text-sm sm:text-base">
            +{pointsEarned} points! Moving to next round...
          </p>
          {teamMode && (
            <p className="text-green-600 text-sm">
              Points added to {currentTeam === 'teamA' ? 'Team A' : 'Team B'}
            </p>
          )}
        </div>
      )}

      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-lg sm:text-xl md:text-2xl font-heading font-bold text-ink mb-2">Arrange in Correct Order</h2>
        <p className="text-slate-body text-sm sm:text-base mb-4 sm:mb-6">
          {testament === 'oldTestament' ? 'Old Testament' : 'New Testament'} - {language === 'english' ? 'English' : 'Malayalam'}
        </p>

        {/* Show correct order when answer is correct */}
        {showCorrect ? (
          <div className="mb-6 sm:mb-8">
            <h3 className="text-base sm:text-lg font-semibold text-green-700 mb-3 sm:mb-4">Correct Order:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              {books.map((book, index) => (
                <div
                  key={index}
                  className="bg-green-100 border-2 border-green-400 rounded-lg p-3 sm:p-4 text-center"
                >
                  <span className="font-semibold text-green-800 text-sm sm:text-base">{book}</span>
                  <div className="text-xs text-green-600 mt-1">Position {index + 1}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {feedbackError && (
              <div role="alert" className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium">
                {feedbackError}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 mb-6 sm:mb-8">
              {shuffledBooks.map((book, index) => {
                const isSelected = selectedIndex === index;
                return (
                  <div
                    key={book}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
                      if (!Number.isNaN(fromIndex)) {
                        moveBook(fromIndex, index);
                      }
                    }}
                    className={`border-2 rounded-xl p-3 text-center transition-all flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'bg-brand-blue text-white border-brand-blue shadow-brand'
                        : 'bg-sky-tint-1/70 border-brand-blue/30 text-ink hover:bg-sky-tint-1'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleCardTap(index)}
                      className="w-full text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-lg py-1"
                    >
                      <span className={`font-heading font-semibold text-sm sm:text-base block ${isSelected ? 'text-white' : 'text-ink'}`}>
                        {book}
                      </span>
                      <div className={`text-xs mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-body'}`}>
                        Position {index + 1}
                      </div>
                    </button>

                    <div className="flex justify-center gap-1.5 pt-1 border-t border-black/5">
                      <button
                        type="button"
                        onClick={() => moveBook(index, index - 1)}
                        disabled={index === 0}
                        aria-label={`Move ${book} earlier`}
                        className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${
                          isSelected ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-white hover:bg-brand-blue/10 text-brand-blue border border-mist'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBook(index, index + 1)}
                        disabled={index === shuffledBooks.length - 1}
                        aria-label={`Move ${book} later`}
                        className={`p-1.5 rounded-lg transition-colors disabled:opacity-30 ${
                          isSelected ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-white hover:bg-brand-blue/10 text-brand-blue border border-mist'
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {!showCorrect && (
          <button
            type="button"
            onClick={checkOrder}
            className="bg-green-600 hover:bg-green-700 text-white py-3 px-8 rounded-btn font-semibold text-sm sm:text-base transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            Check Order
          </button>
        )}

        {!showCorrect && (
          <p className="text-xs sm:text-sm text-slate-body mt-3 sm:mt-4">
            Tap two books to swap, use the arrows, or drag and drop to arrange in order
          </p>
        )}
      </div>

      {/* Score Display */}
      {!showCorrect && (
        <div className="text-center text-xs sm:text-sm text-gray-500">
          {teamMode ? (
            <>
              <span className="font-bold text-blue-600">A: {teams.teamA}</span> | 
              <span className="font-bold text-red-600"> B: {teams.teamB}</span>
            </>
          ) : (
            <>Score: <span className="font-bold text-blue-600">{score}</span></>
          )}
        </div>
      )}
    </div>
  );
};

export default BibleBookOrder;