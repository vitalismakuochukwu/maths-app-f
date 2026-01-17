import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';
const CountingGame = () => {
  const { addStar } = useProgress();
  const [targetNumber, setTargetNumber] = useState(1);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("Let's play!");

  // Generate a new round
  const generateRound = () => {
    const newTarget = Math.floor(Math.random() * 5) + 1; // Numbers 1-5 for toddlers
    setTargetNumber(newTarget);
    
    // Create options (one correct, two wrong)
    const newOptions = [newTarget];
    while (newOptions.length < 3) {
      const r = Math.floor(Math.random() * 5) + 1;
      if (!newOptions.includes(r)) newOptions.push(r);
    }
    
    // Shuffle options
    setOptions(newOptions.sort(() => Math.random() - 0.5));
    
    speak(`Can you find the number ${newTarget}?`);
    setMessage(`Find ${newTarget}`);
  };

  // Text-to-Speech helper
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slower for kids
    utterance.pitch = 1.2; // Slightly higher pitch sounds friendlier
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleGuess = (number) => {
    if (number === targetNumber) {
      setMessage("Yay! Good job!");
      speak("Yay! Good job!");
      addStar();
      setTimeout(generateRound, 2000); // Wait 2 seconds before next round
    } else {
      speak("Oops, try again.");
    }
  };

  // Visual representation (Apples for counting)
  const renderVisuals = (num) => {
    return "🍎".repeat(num);
  };

  return (
    <div className="text-center p-5 font-sans">
      <h1>{message}</h1>
      
      {/* The Visual Clue */}
      <div className="text-6xl my-5">
        {renderVisuals(targetNumber)}
      </div>

      {/* The Controls */}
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

export default CountingGame;