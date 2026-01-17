import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';
import { speak, playWrongSound } from '../soundUtils';

const shapes = ['circle', 'square', 'triangle'];
const colors = [
  { name: 'red', hex: '#EF4444' },
  { name: 'blue', hex: '#3B82F6' },
  { name: 'green', hex: '#22C55E' },
  { name: 'yellow', hex: '#FBBF24' },
];

const Shape = ({ color, shape, onClick }) => {
  const shapeClasses = {
    circle: 'w-32 h-32 rounded-full',
    square: 'w-32 h-32 rounded-lg',
    triangle: 'w-0 h-0 border-l-[64px] border-l-transparent border-b-[128px] border-r-[64px] border-r-transparent',
  };
  const style = shape === 'triangle' ? { borderBottomColor: color.hex } : { backgroundColor: color.hex };

  return (
    <button
      onClick={onClick}
      className={`transition-transform hover:scale-110 active:scale-95 ${shapeClasses[shape]}`}
      style={style}
    />
  );
};

const ColorAndShapeEngine = ({ childId }) => {
  const { addStar, currentLevel, setCurrentLevel, stars, setStars, soundEnabled = true } = useProgress();
  const navigate = useNavigate();
  const [target, setTarget] = useState(null);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState('');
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
    const newOptions = [];
    while (newOptions.length < 3) {
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      if (!newOptions.some(opt => opt.shape === shape && opt.color.name === color.name)) {
        newOptions.push({ shape, color });
      }
    }
    setOptions(newOptions);

    const newTarget = newOptions[Math.floor(Math.random() * newOptions.length)];
    setTarget(newTarget);
    
    const question = `Touch the ${newTarget.color.name} ${newTarget.shape}!`;
    setMessage(question);
    if (soundEnabled) speak(question);
  };

  useEffect(() => {
    generateRound();
  }, [currentLevel]);

  const saveProgress = async (newStars, newLevel) => {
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
      const activeChild = JSON.parse(localStorage.getItem('activeChild'));
      if (activeChild) {
        activeChild.stars = newStars;
        activeChild.currentLevel = newLevel;
        activeChild.highScore = Math.max(activeChild.highScore || 0, newStars);
        localStorage.setItem('activeChild', JSON.stringify(activeChild));
        setHighScore(activeChild.highScore);
      }
    } catch (error) {
      console.error("Failed to save child progress", error);
    }
  };

  const handleGuess = (option) => {
    if (option.shape === target.shape && option.color.name === target.color.name) {
      const newCount = correctCount + 1;
      setCorrectCount(newCount);
      
      let nextLevel = currentLevel;
      let newStars = stars + 1;

      if (newCount >= 20) {
        nextLevel = currentLevel + 1;
        newStars = 0;
        setShowCelebration(true);
      } else {
        if (soundEnabled) speak("Good job!");
      }

      if (newStars === 0 && setStars) setStars(0);
      else addStar();
      
      saveProgress(newStars, nextLevel);

      if (newCount >= 20) {
        setTimeout(() => {
          setCurrentLevel(nextLevel);
          setCorrectCount(0);
          setShowCelebration(false);
          generateRound();
        }, 3000);
      } else {
        setTimeout(generateRound, 1500);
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
    <div className="p-8 text-center relative">
      {showCelebration && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-10 rounded-3xl shadow-2xl text-center animate-bounce border-4 border-yellow-400">
            <div className="text-8xl mb-4">🎉🏆🎉</div>
            <h2 className="text-4xl font-bold text-blue-600 mb-4">Level Up!</h2>
            <p className="text-2xl text-gray-600">You are now Level {currentLevel + 1}!</p>
          </div>
        </div>
      )}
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

      <h2 className="text-4xl font-bold text-slate-700 mb-12">{message}</h2>
      <div className="flex justify-center items-center gap-12 md:gap-20">
        {options.map((opt, i) => (
          <Shape key={i} shape={opt.shape} color={opt.color} onClick={() => handleGuess(opt)} />
        ))}
      </div>
    </div>
  );
};

export default ColorAndShapeEngine;