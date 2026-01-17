import React from 'react';

const WavyLoader = () => {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center z-50">
      <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center border-4 border-blue-100">
        <div className="flex space-x-3 mb-4">
          <div className="w-6 h-6 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-6 h-6 bg-green-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-6 h-6 bg-yellow-500 rounded-full animate-bounce"></div>
        </div>
        <p className="text-slate-600 font-bold text-xl animate-pulse">Processing...</p>
      </div>
    </div>
  );
};

export default WavyLoader;