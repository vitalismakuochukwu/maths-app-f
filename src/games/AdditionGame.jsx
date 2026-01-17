import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';

const AdditionGame = () => {
  const { addStar } = useProgress();
  const [num1, setNum1] = useState(1);
  const [num2, setNum2] = useState(1);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("Let's add!");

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
    // Keep numbers small (1-3) so the sum is easy (2-6)
    const n1 = Math.floor(Math.random() * 3) + 1;
    const n2 = Math.floor(Math.random() * 3) + 1;
    const sum = n1 + n2;
    
    setNum1(n1);
    setNum2(n2);

    // Create options
    const newOptions = [sum];
    while (newOptions.length < 3) {
      const r = Math.floor(Math.random() * 5) + 2; // Random answers between 2-6
      if (!newOptions.includes(r)) newOptions.push(r);
    }
    
    setOptions(newOptions.sort(() => Math.random() - 0.5));
    
    speak(`What is ${n1} plus ${n2}?`);
    setMessage(`${n1} + ${n2} = ?`);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleGuess = (number) => {
    if (number === num1 + num2) {
      setMessage("Yay! Good job!");
      speak("Yay! Good job!");
      addStar();
      setTimeout(generateRound, 2000);
    } else {
      playWrongSound();
      speak("Oops, try again.");
    }
  };

  return (
    <div className="text-center p-5 font-sans">
      <h1 className="text-4xl mb-5">{message}</h1>
      
      <div className="flex justify-center items-center gap-4 text-6xl my-10 flex-wrap">
        <div>{"🍎".repeat(num1)}</div>
        <div className="text-4xl font-bold text-gray-600">+</div>
        <div>{"🍎".repeat(num2)}</div>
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