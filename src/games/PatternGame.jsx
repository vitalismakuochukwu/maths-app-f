import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';

const PatternGame = () => {
  const { addStar } = useProgress();
  const [sequence, setSequence] = useState([]);
  const [target, setTarget] = useState(null);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("Let's play!");

  const colors = [
    { name: 'Red', id: 'red', hex: '#EF4444' },
    { name: 'Blue', id: 'blue', hex: '#3B82F6' },
    { name: 'Green', id: 'green', hex: '#22C55E' },
    { name: 'Yellow', id: 'yellow', hex: '#EAB308' }
  ];

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const playWrongSound = () => {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
    oscillator.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.3);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
  };

  const generateRound = () => {
    // Pick two distinct colors
    const shuffledColors = [...colors].sort(() => Math.random() - 0.5);
    const colorA = shuffledColors[0];
    const colorB = shuffledColors[1];

    // Pattern: A, B, A, ? (Target: B)
    const newSequence = [colorA, colorB, colorA];
    const newTarget = colorB;

    setSequence(newSequence);
    setTarget(newTarget);
    
    // Options: Target + 2 random wrong ones
    const wrongOptions = colors.filter(c => c.id !== newTarget.id);
    const randomWrong = wrongOptions.sort(() => Math.random() - 0.5).slice(0, 2);
    const newOptions = [newTarget, ...randomWrong].sort(() => Math.random() - 0.5);
    
    setOptions(newOptions);
    
    speak("What comes next?");
    setMessage("What comes next?");
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleGuess = (colorId) => {
    if (colorId === target.id) {
      setMessage("Yay! Good job!");
      speak("Yay! Good job!");
      addStar();
      setTimeout(generateRound, 2000);
    } else {
      playWrongSound();
      speak("Oops, try again.");
    }
  };

  if (!target) return <div>Loading...</div>;

  return (
    <div className="text-center p-5 font-sans">
      <h1 className="text-4xl mb-5">{message}</h1>
      
      <div className="flex justify-center items-center gap-4 my-10">
        {sequence.map((color, index) => (
          <div 
            key={index} 
            className="w-24 h-24 rounded-full shadow-md"
            style={{ backgroundColor: color.hex }}
          />
        ))}
        <div className="w-24 h-24 rounded-full border-4 border-dashed border-gray-400 flex items-center justify-center text-4xl text-gray-400 bg-gray-50">
          ?
        </div>
      </div>

      <div className="flex justify-center gap-5 flex-wrap">
        {options.map((color) => (
          <button
            key={color.id}
            onClick={() => handleGuess(color.id)}
            className="w-24 h-24 rounded-full border-none cursor-pointer shadow-md hover:shadow-lg active:shadow-inner transition-transform hover:scale-105"
            style={{ backgroundColor: color.hex }}
            aria-label={color.name}
          />
        ))}
      </div>
    </div>
  );
};

export default PatternGame;