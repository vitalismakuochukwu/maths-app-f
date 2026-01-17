import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';
const ShapeGame = () => {
  const { addStar } = useProgress();
  const [targetShape, setTargetShape] = useState(null);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("Let's play!");

  // Shape definitions with SVG rendering functions
  const shapes = [
    { 
      name: 'Circle', 
      id: 'circle',
      render: () => <circle cx="50" cy="50" r="40" fill="#FF6B6B" /> 
    },
    { 
      name: 'Square', 
      id: 'square',
      render: () => <rect x="15" y="15" width="70" height="70" fill="#4ECDC4" /> 
    },
    { 
      name: 'Triangle', 
      id: 'triangle',
      render: () => <polygon points="50,15 85,85 15,85" fill="#FFE66D" /> 
    }
  ];

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const generateRound = () => {
    // Pick a random target
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    setTargetShape(randomShape);
    
    // Shuffle options (always show all 3 for this game)
    const shuffled = [...shapes].sort(() => Math.random() - 0.5);
    setOptions(shuffled);
    
    speak(`Find the ${randomShape.name}`);
    setMessage(`Find the ${randomShape.name}`);
  };

  useEffect(() => {
    generateRound();
  }, []);

  const handleGuess = (shapeId) => {
    if (shapeId === targetShape.id) {
      setMessage("Yay! Good job!");
      speak("Yay! Good job!");
      addStar();
      setTimeout(generateRound, 2000);
    } else {
      speak("Oops, try again.");
    }
  };

  if (!targetShape) return <div>Loading...</div>;

  return (
    <div className={styles.container}>
      <h1>{message}</h1>
      
      <div className={styles.spacer}></div>

      <div className={styles.controls}>
        {options.map((shape) => (
          <button
            key={shape.id}
            onClick={() => handleGuess(shape.id)}
            className={styles.button}
            aria-label={shape.name}
          >
            <svg width="100" height="100" viewBox="0 0 100 100">
              {shape.render()}
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};


export default ShapeGame;