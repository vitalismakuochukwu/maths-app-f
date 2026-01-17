import React from 'react';

const CurriculumSection = () => {
  return (
    <section id="curriculum" className="py-16 px-4 bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Grows With Your Child</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Level 1 */}
          <div className="bg-slate-800 p-8 rounded-2xl shadow-md hover:shadow-xl transition-shadow border-t-4 border-yellow-400">
            <div className="text-sm font-bold text-yellow-500 uppercase tracking-wide mb-2">Ages 1-2</div>
            <h3 className="text-2xl font-bold mb-2">Sensory Math</h3>
            <p className="text-slate-400 mb-4 text-sm">Building the foundation of perception and recognition.</p>
            <ul className="space-y-2 text-slate-300 list-none pl-0">
              <li>• Colors & Shapes</li>
              <li>• Big vs. Small</li>
              <li>• Touch Recognition</li>
            </ul>
          </div>
          {/* Level 2 */}
          <div className="bg-slate-800 p-8 rounded-2xl shadow-md hover:shadow-xl transition-shadow border-t-4 border-blue-400">
            <div className="text-sm font-bold text-blue-500 uppercase tracking-wide mb-2">Ages 3-4</div>
            <h3 className="text-2xl font-bold mb-2">Counting & Sets</h3>
            <p className="text-slate-400 mb-4 text-sm">Connecting numbers to the real world.</p>
            <ul className="space-y-2 text-slate-300 list-none pl-0">
              <li>• Counting to 10</li>
              <li>• Identifying Shapes</li>
              <li>• Number Tracing</li>
            </ul>
          </div>
          {/* Level 3 */}
          <div className="bg-slate-800 p-8 rounded-2xl shadow-md hover:shadow-xl transition-shadow border-t-4 border-purple-400">
            <div className="text-sm font-bold text-purple-500 uppercase tracking-wide mb-2">Age 5</div>
            <h3 className="text-2xl font-bold mb-2">Early Logic</h3>
            <p className="text-slate-400 mb-4 text-sm">Preparing for kindergarten with problem solving.</p>
            <ul className="space-y-2 text-slate-300 list-none pl-0">
              <li>• Basic Addition</li>
              <li>• Pattern Recognition</li>
              <li>• Greater Than / Less Than</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CurriculumSection;