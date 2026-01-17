import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProgress } from './context/ProgressContext';
import { speak, playWrongSound } from './soundUtils';

const AdditionGame = ({ childId }) => {
  const { addStar, currentLevel, setCurrentLevel, stars, setStars, soundEnabled = true } = useProgress();
  const navigate = useNavigate();
  const [num1, setNum1] = useState(1);
  const [num2, setNum2] = useState(1);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("");
  const [correctCount, setCorrectCount] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [lastScore, setLastScore] = useState(0);
  const [lives, setLives] = useState(3);

  useEffect(() => {
    const childStr = localStorage.getItem('activeChild');
    if (childStr) {
      const child = JSON.parse(childStr);
      setHighScore(child.highScore || 0);
    }
  }, []);

  const generateRound = () => {
    // This is the "Strong Math Engine" for ages 5+
    // Difficulty scales: Level 1 (Sum to 5), Level 2 (Sum to 10), Level 3 (Sum to 20), Level 4+ (Higher)
    const max = currentLevel === 1 ? 5 : currentLevel === 2 ? 10 : 20 + (currentLevel - 3) * 5;
    const n1 = Math.floor(Math.random() * (max / 2)) + 1;
    const n2 = Math.floor(Math.random() * (max / 2)) + 1;
    setNum1(n1);
    setNum2(n2);
    const sum = n1 + n2;

    const newOptions = [sum];
    while (newOptions.length < 3) {
      const r = Math.floor(Math.random() * max) + 1;
      if (!newOptions.includes(r)) newOptions.push(r);
    }
    setOptions(newOptions.sort(() => Math.random() - 0.5));
    setMessage(`${n1} + ${n2} = ?`);
    if (soundEnabled) speak(`What is ${n1} plus ${n2}?`);
  };

  useEffect(() => {
    generateRound();
  }, [currentLevel]); // Regenerate round when level changes

  const saveProgress = async (newStars, newLevel) => {
    const activeChildStr = localStorage.getItem('activeChild');
    const storedUserStr = localStorage.getItem('user');
    
    if (activeChildStr) {
      // Save to Child Profile
      const child = JSON.parse(activeChildStr);
      try {
        await fetch('https://maths-app-backend.onrender.com/api/auth/update-child-progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: childId,
            stars: newStars,
            currentLevel: newLevel,
            highScore: Math.max(highScore, newStars)
          }),
        });
        // Update local storage so UI stays in sync
        child.stars = newStars;
        child.currentLevel = newLevel;
        child.highScore = Math.max(child.highScore || 0, newStars);
        localStorage.setItem('activeChild', JSON.stringify(child));
        setHighScore(child.highScore);
      } catch (error) {
        console.error("Failed to save child progress", error);
      }
    } else if (storedUserStr) {
      // Save to Parent Profile (Fallback)
      const user = JSON.parse(storedUserStr);
      try {
        await fetch('https://maths-app-backend.onrender.com/api/auth/update-progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: user.id,
            stars: newStars,
            currentLevel: newLevel
          }),
        });
      } catch (error) {
        console.error("Failed to save progress", error);
      }
    }
  };

  const handleGuess = (number) => {
    const correctAnswer = num1 + num2;

    if (number === correctAnswer) {
      const newCount = correctCount + 1;
      setCorrectCount(newCount);
      
      let nextLevel = currentLevel;
      let newStars = stars + 1;
      let successMsg = "Correct!";

      // Progression Logic:
      // "Seamless 20" Rule
      if (newCount >= 20) {
        nextLevel = currentLevel + 1;
        newStars = 0; // Reset stars for the new level
        successMsg = `Congratulations! You are now a Level ${nextLevel} Wizard! 🌟`;
        setShowCelebration(true);
        // Note: We don't reset correctCount immediately to let them see the full bar
      } else {
        if (soundEnabled) speak("Correct!");
      }

      if (newStars === 0 && setStars) setStars(0);
      else addStar();
      
      // Save progress with potentially new level
      saveProgress(newStars, nextLevel);

      if (newCount >= 20) {
        // Freeze for celebration, then auto-load next level
        setTimeout(() => {
          setCurrentLevel(nextLevel);
          setCorrectCount(0);
          setShowCelebration(false);
          generateRound();
        }, 3000);
      } else {
        setTimeout(generateRound, 2000);
      }
    } else {
      if (soundEnabled) playWrongSound();
      
      const score = (currentLevel - 1) * 20 + correctCount;
      setLastScore(score);

      if (score > highScore) {
        setHighScore(score);
        if (soundEnabled) speak(`New High Score! ${score}`);
        const childStr = localStorage.getItem('activeChild');
        if (childStr) {
          const child = JSON.parse(childStr);
          child.highScore = score;
          localStorage.setItem('activeChild', JSON.stringify(child));
          
          // Sync High Score to Backend immediately
          fetch('https://maths-app-backend.onrender.com/api/auth/update-child-progress', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: childId, highScore: score }),
          }).catch(err => console.error("Failed to sync high score", err));
        }
      } else if (soundEnabled) {
        speak("Game Over!");
      }
      
      setShowGameOver(true);
    }
  };

  return (
    <div className="text-center p-5 font-sans relative">
      {/* Celebration Popup */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-3xl shadow-2xl text-center animate-bounce border-4 border-yellow-400">
            <div className="text-8xl mb-4">🎉🏆🎉</div>
            <h2 className="text-4xl font-bold text-blue-600 mb-4">Level Up!</h2>
            <p className="text-2xl text-gray-600">You are now a Level {currentLevel + 1} Wizard!</p>
          </div>
        </div>
      )}

      {/* Game Over Popup */}
      {showGameOver && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-3xl shadow-2xl text-center animate-bounce border-4 border-red-400">
            <div className="text-8xl mb-4">😢</div>
            <h2 className="text-4xl font-bold text-red-600 mb-4">Game Over!</h2>
            <p className="text-2xl text-gray-600">Score: {lastScore}</p>
            {lastScore >= highScore && lastScore > 0 && <p className="text-xl text-green-600 font-bold mt-2">New High Score! 🎉</p>}
            <p className="text-lg text-gray-400 mt-4">Try Again!</p>
            {lives > 0 ? (
              <button
                onClick={() => {
                  setLives(lives - 1);
                  setShowGameOver(false);
                  // Try Again: Keep stars and level, just new question
                  generateRound();
                }}
                className="mt-6 mx-2 bg-green-100 text-green-600 border-2 border-green-200 px-6 py-2 rounded-full font-bold hover:bg-green-200 transition-colors"
              >
                Try Again 🔄 ({lives} Lives Left)
              </button>
            ) : (
              <p className="text-red-500 font-bold mt-4">No lives left! Please restart.</p>
            )}
            <button
              onClick={() => {
                setShowGameOver(false);
                setStars(0);
                setCurrentLevel(1);
                setCorrectCount(0);
                saveProgress(0, 1);
                setLives(3);
                generateRound();
              }}
              className="mt-6 mx-2 bg-red-100 text-red-600 border-2 border-red-200 px-6 py-2 rounded-full font-bold hover:bg-red-200 transition-colors"
            >
              Restart 🔁
            </button>
            <button
              onClick={() => navigate('/play')}
              className="mt-6 mx-2 bg-gray-100 text-gray-600 border-2 border-gray-200 px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition-colors"
            >
              Quit 🚪
            </button>
          </div>
        </div>
      )}

      <div className="absolute top-0 right-0 m-2 md:m-4 bg-yellow-100 px-2 md:px-4 py-1 md:py-2 rounded-full shadow-md border-2 border-yellow-300 animate-pulse">
        <span className="text-yellow-700 font-bold text-sm md:text-lg">🏆 High Score: {highScore}</span>
      </div>
      <div className="absolute top-0 left-0 m-2 md:m-4 bg-red-100 px-2 md:px-4 py-1 md:py-2 rounded-full shadow-md border-2 border-red-300">
        <span className="text-red-600 font-bold text-sm md:text-lg">❤️ Lives: {lives}</span>
      </div>

      {/* Header / Progress */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="flex justify-between items-end mb-2">
          <h2 className="text-2xl font-bold text-slate-700">
            The Logic Lab 🧪
          </h2>
          <span className="text-blue-600 font-bold">Level {currentLevel}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-6 border-2 border-gray-300 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-green-400 to-green-600 h-full transition-all duration-500 ease-out" 
            style={{ width: `${Math.min((correctCount / 20) * 100, 100)}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-400 mt-1">{20 - correctCount} more to unlock next level!</p>
      </div>
      
      <h1 className="text-4xl mb-8 text-slate-800">{message}</h1>
      
      {/* WORLD 3: LOGIC LAB (4-5+ Years) */}
      <div className="flex justify-center items-center gap-4 text-6xl my-10 flex-wrap font-mono text-slate-700">
        <div className="bg-white p-4 rounded-xl shadow-md">{num1}</div>
        <div className="text-blue-500">+</div>
        <div className="bg-white p-4 rounded-xl shadow-md">{num2}</div>
        <div>=</div>
        <div className="bg-gray-200 p-4 rounded-xl w-24 h-24 flex items-center justify-center">?</div>
      </div>

      <div className="flex justify-center gap-5">
        {options.map((num) => (
          <button
            key={num}
            onClick={() => handleGuess(num)}
            className="text-4xl px-10 py-5 rounded-xl border-none bg-yellow-400 cursor-pointer shadow-md hover:bg-yellow-500 active:shadow-inner"
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AdditionGame;