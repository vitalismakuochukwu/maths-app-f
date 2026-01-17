import React, { useState } from 'react';

const FloatingMessage = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleMessageClick = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-28 right-8 z-50 bg-white p-6 rounded-2xl shadow-2xl border border-slate-100 w-72 sm:w-96 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Contact Support</h3>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
          </div>
          <p className="text-slate-600 mb-4">How can I help you with your math today?</p>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-slate-700">
              <span className="text-xl">📞</span>
              <a href="tel:07026139914" className="hover:text-blue-600 font-medium">07026139914</a>
            </div>
            <div className="flex items-center gap-3 text-slate-700">
              <span className="text-xl">✉️</span>
              <a href="mailto:vitalismakuochukwu@gmail.com" className="hover:text-blue-600 font-medium text-sm">vitalismakuochukwu@gmail.com</a>
            </div>
          </div>
        </div>
      )}

      <div 
        onClick={handleMessageClick}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-blue-700 hover:scale-110 transition-all duration-300 group"
      >
        <div className="relative">
          <span className="text-3xl">💬</span>
          <span className="absolute -top-2 -right-2 text-xs bg-white text-blue-600 font-bold px-1 rounded-full shadow-sm">Hi!</span>
        </div>
        
        {/* Tooltip */}
        <div className="absolute right-20 bg-gray-800 text-white text-sm px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Need Help?
        </div>
      </div>
    </>
  );
};

export default FloatingMessage;