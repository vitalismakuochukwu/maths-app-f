import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext';

const PlayPage = () => {
  const { stars, currentLevel } = useProgress();
  const [activeChild, setActiveChild] = useState(null);

  useEffect(() => {
    const childStr = localStorage.getItem('activeChild');
    if (childStr) {
      setActiveChild(JSON.parse(childStr));
    }
  }, []);

  const getVisibleGames = () => {
    if (!activeChild) return games;
    const { age } = activeChild;
    if (age <= 2) return games.filter(g => g.title === 'Shapes' || g.title === 'Colors');
    if (age <= 4) return games.filter(g => g.title === 'Counting' || g.title === 'Patterns');
    return games.filter(g => g.title === 'Addition');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-12 bg-white p-6 rounded-2xl shadow-sm">
          <div>
            <h1 className="text-4xl font-bold text-slate-800">Hi, {activeChild ? activeChild.name : 'Friend'}! 🚀</h1>
            <p className="text-slate-500">Ready to continue your adventure?</p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-sm text-slate-400 font-bold uppercase">Level</div>
              <div className="text-3xl font-bold text-blue-600">{currentLevel}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-slate-400 font-bold uppercase">Stars</div>
              <div className="text-3xl font-bold text-yellow-500">{stars} ⭐</div>
            </div>
          </div>
        </div>

        {/* Main Adventure Button */}
        <div className="mb-12">
          <Link to="/play/session" className="block group relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-500 to-purple-600 p-8 shadow-xl transition-transform hover:scale-[1.02] no-underline cursor-pointer">
            <div className="relative z-10 flex items-center justify-between">
              <div className="text-white">
                <h2 className="text-3xl font-bold mb-2">Continue Your Journey 🗺️</h2>
                <p className="text-indigo-100">Enter your unique world: {activeChild && activeChild.age <= 2 ? "The Sensory Garden" : activeChild && activeChild.age <= 4 ? "The Counting Quest" : "The Logic Lab"}</p>
              </div>
              <div className="text-6xl bg-white/20 p-4 rounded-full">▶️</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PlayPage;