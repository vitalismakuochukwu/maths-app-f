import React from 'react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <section className="relative py-20 px-4 text-center bg-cover bg-center" style={{ backgroundImage: "url('/image.png')" }}>
      {/* Overlay to ensure text readability */}
      <div className="absolute inset-0 bg-blue-50 opacity-40"></div>
      
      <div className="relative z-10 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-bold text-blue-900 mb-6 leading-tight">
          Unlock Your Child's <span className="text-green-500">Full Potential</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Math isn't just numbers; it's a way of thinking. Give them the best start with our research-backed, ad-free platform for kids ages 1-5.
        </p>
        <Link 
          to="/play" 
          className="inline-block bg-green-500 text-white text-xl font-bold px-10 py-4 rounded-full shadow-lg hover:bg-green-600 hover:scale-105 transition-transform no-underline"
        >
          Start Guest Demo 🚀
        </Link>
        <div className="mt-12">
          {/* Placeholder for Hero Image */}
          <div className="bg-white p-4 rounded-2xl shadow-xl max-w-lg mx-auto transform -rotate-2">
             <img 
               src="/image.png" 
               alt="Happy child learning math" 
               className="w-full h-auto rounded-xl"
             />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;