import React from 'react';
import { useNavigate } from 'react-router-dom';

const FooterSection = () => {
  const navigate = useNavigate();
  return (
    <section id="join" className="py-20 px-4 bg-slate-950 text-white text-center">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold mb-4">Start Your Child's Math Journey Today</h2>
        <p className="text-slate-400 mb-8">Join 5,000+ happy families who prioritize quality screen time. The first month is on us.</p>
        
        <form className="flex flex-col md:flex-row gap-4 justify-center" onSubmit={(e) => { e.preventDefault(); navigate('/register'); }}>
          <input 
            type="email" 
            placeholder="Enter your email address" 
            className="px-6 py-4 rounded-full text-gray-900 flex-grow focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button className="bg-green-500 text-white px-8 py-4 rounded-full font-bold hover:bg-green-600 transition border-none cursor-pointer">
            Get Started
          </button>
        </form>
        <p className="text-xs text-slate-500 mt-4">No credit card required for guest demo.</p>
      </div>
    </section>
  );
};

export default FooterSection;