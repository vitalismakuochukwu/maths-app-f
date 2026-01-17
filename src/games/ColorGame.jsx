import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';

const ColorGame = () => {
  const { addStar } = useProgress();
  const [targetColor, setTargetColor] = useState(null);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("Let's play!");

  const colors = [
    { name: 'Red', id: 'red', hex: '#EF4444' },
    { name: 'Blue', id: 'blue', hex: '#3B82F6' },
    { name: 'Green', id: 'green', hex: '#22C55E' }
  ];

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const generateRound = () => {
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    setTargetColor(randomColor);
    
    // Shuffle options
    const shuffled = [...colors].sort(() => Math.random() - 0.5);
    setOptions(shuffled);
    
    speak(`Find ${randomColor.name}`);
    setMessage(`Find ${randomColor.name}`);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleGuess = (colorId) => {
    if (colorId === targetColor.id) {
      setMessage("Yay! Good job!");
      speak("Yay! Good job!");
      addStar();
      setTimeout(generateRound, 2000);
    } else {
      speak("Oops, try again.");
    }
  };

  if (!targetColor) return <div>Loading...</div>;

  return (
    <div className="text-center p-5 font-sans">
      <h1>{message}</h1>
      
      <div className="h-12"></div>

      <div className="flex justify-center gap-5 flex-wrap">
        {options.map((color) => (
          <button
            key={color.id}
            onClick={() => handleGuess(color.id)}
            className="w-32 h-32 rounded-2xl border-none cursor-pointer shadow-md hover:shadow-lg active:shadow-inner transition-transform hover:scale-105"
            style={{ backgroundColor: color.hex }}
            aria-label={color.name}
          />
        ))}
      </div>
    </div>
  );
};

export default ColorGame;