import { createContext, useState, useContext } from 'react';

const ProgressContext = createContext();

export const ProgressProvider = ({ children }) => {
  const [stars, setStars] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('soundEnabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const addStar = () => {
    setStars((prev) => prev + 1);
    // Play a global 'success' sound here if desired
  };

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const newState = !prev;
      localStorage.setItem('soundEnabled', JSON.stringify(newState));
      return newState;
    });
  };

  return (
    <ProgressContext.Provider value={{ stars, addStar, currentLevel, setCurrentLevel, soundEnabled, toggleSound, setStars }}>
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};