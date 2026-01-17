import React, { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';
import { speak } from '../soundUtils';

const Settings = ({ onReset }) => {
  const { soundEnabled, toggleSound, currentLevel, setCurrentLevel, setStars } = useProgress();
  const [activeChild, setActiveChild] = useState(null);

  useEffect(() => {
    const childStr = localStorage.getItem('activeChild');
    if (childStr) {
      setActiveChild(JSON.parse(childStr));
    }
  }, []);

  const updateDifficulty = async (level) => {
    // Update the state locally for instant UI change
    setCurrentLevel(level);
    
    // Update the Database so the child stays on this level
    if (activeChild) {
      const updatedChild = { ...activeChild, currentLevel: level };
      setActiveChild(updatedChild);
      localStorage.setItem('activeChild', JSON.stringify(updatedChild));

      try {
        await fetch('https://maths-app-backend.onrender.com/api/auth/update-child-progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: activeChild._id || activeChild.id,
            currentLevel: level
          }),
        });
      } catch (error) {
        console.error("Failed to update difficulty", error);
      }
    }
    
    speak(`Difficulty set to level ${level}. Ready to learn!`);
  };

  const handleReset = async () => {
    if (onReset) {
      await onReset();
      speak("All data has been reset.");
      return;
    }

    if (window.confirm("Are you sure? This will delete all stars and levels for this child.")) {
      // 1. Reset everything to zero
      setStars(0);
      setCurrentLevel(1);

      // 2. Tell the Backend to wipe the data
      if (activeChild) {
        const updatedChild = { ...activeChild, stars: 0, currentLevel: 1, highScore: 0 };
        setActiveChild(updatedChild);
        localStorage.setItem('activeChild', JSON.stringify(updatedChild));

        try {
          await fetch('https://maths-app-backend.onrender.com/api/auth/update-child-progress', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: activeChild._id || activeChild.id,
              stars: 0,
              currentLevel: 1,
              highScore: 0
            }),
          });
        } catch (error) {
          console.error("Failed to reset progress", error);
        }
      }
      
      speak("Progress has been reset. Back to number one!");
    }
  };

  const getLevelColor = (level) => {
    if (currentLevel !== level) return 'bg-gray-100 text-gray-400 hover:bg-gray-200';
    if (level === 1) return 'bg-green-500 text-white shadow-lg scale-110 ring-4 ring-green-200';
    if (level === 2) return 'bg-yellow-500 text-white shadow-lg scale-110 ring-4 ring-yellow-200';
    if (level === 3) return 'bg-red-500 text-white shadow-lg scale-110 ring-4 ring-red-200';
    return 'bg-blue-500';
  };

  return (
    <div className="text-center p-5 font-sans">
      <h1 className="text-4xl mb-8">Settings</h1>
      
      <div className="my-8 p-6 bg-white rounded-xl shadow-md inline-block">
        <label className="flex items-center justify-center gap-4 text-2xl cursor-pointer select-none mb-8">
          <span>Sound Effects:</span>
          <button 
            onClick={() => toggleSound()}
            className={`px-6 py-2 rounded-lg font-bold ${soundEnabled ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'}`}
          >
            {soundEnabled ? 'ON 🔊' : 'OFF 🔇'}
          </button>
        </label>

        <div className="flex flex-col items-center gap-4 text-2xl border-t pt-8">
          <span>Difficulty Level:</span>
          <div className="flex gap-4">
            {[1, 2, 3].map((level) => (
              <button
                key={level}
                onClick={() => updateDifficulty(level)}
                className={`w-16 h-16 rounded-full font-bold text-2xl transition-all ${getLevelColor(level)}`}
              >
                {level}
              </button>
            ))}
          </div>
          <div className="text-lg text-gray-500 font-medium mt-2">
            {currentLevel === 1 && "Easy (Toddler)"}
            {currentLevel === 2 && "Medium (Preschool)"}
            {currentLevel === 3 && "Hard (Kindergarten)"}
          </div>
        </div>
      </div>
      
      <div className="mt-10">
        <button 
          onClick={handleReset}
          className="bg-red-500 text-white border-none px-6 py-3 rounded-xl text-xl hover:bg-red-600 cursor-pointer font-bold shadow-md transition-colors"
        >
          Reset Progress 🗑️
        </button>
      </div>
    </div>
  );
};

export default Settings;