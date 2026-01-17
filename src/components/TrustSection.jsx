import React from 'react';

const TrustSection = () => {
  return (
    <section id="trust" className="py-16 px-4 bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Why Parents Trust TinyMath</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="text-5xl mb-4">🚫</div>
            <h3 className="text-xl font-bold mb-2">100% Ad-Free & Safe</h3>
            <p className="text-slate-300">We believe learning should be uninterrupted. No pop-ups, no banners, no distractions. Just pure, focused math fun in a secure environment.</p>
          </div>
          <div className="text-center p-6">
            <div className="text-5xl mb-4">🧠</div>
            <h3 className="text-xl font-bold mb-2">Montessori Inspired</h3>
            <p className="text-slate-300">Designed by early childhood educators, our curriculum adapts to your child's pace, ensuring they master concepts through hands-on digital play.</p>
          </div>
          <div className="text-center p-6">
            <div className="text-5xl mb-4">🛡️</div>
            <h3 className="text-xl font-bold mb-2">Parent Controlled</h3>
            <p className="text-slate-300">You are in charge. Set daily screen time limits, track progress, and manage multiple child profiles from a single secure dashboard.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSection;