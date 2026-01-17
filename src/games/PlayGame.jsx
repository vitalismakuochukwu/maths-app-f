import React, { useState, useEffect } from 'react';
import ColorAndShapeEngine from './ColorAndShapeEngine';
import CountingQuestGame from './CountingQuestGame';
import AdditionGame from '../AdditionGame';
const PlayGame = () => {
  const [selectedChild, setSelectedChild] = useState(null);

  useEffect(() => {
    const childStr = localStorage.getItem('activeChild');
    if (childStr) {
      setSelectedChild(JSON.parse(childStr));
    }
  }, []);

  // 1. If no child is picked, show a message
  if (!selectedChild) {
    return <p className="text-center text-2xl text-red-500 p-10">Please select a child from the Parent Dashboard to start learning!</p>;
  }

  // 2. Filter the Mathematics based on Age
  const renderGameByAge = () => {
    const { age, _id } = selectedChild;

    if (age <= 2) {
      // UNIQUE FOR 2-YEAR-OLDS (Deeper)
      return <ColorAndShapeEngine childId={_id} />;
    } 
    
    if (age >= 5) {
      // UNIQUE FOR 5-YEAR-OLDS (Amaka) - STRONGER MATH
      return <AdditionGame childId={_id} />;
    }

    // Default for 3-4 year olds
    return <CountingQuestGame childId={_id} />;
  };

  return (
    <div className="learning-space p-4">{renderGameByAge()}</div>
  );
};

export default PlayGame;