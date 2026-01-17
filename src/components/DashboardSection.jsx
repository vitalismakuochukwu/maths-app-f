import React from 'react';

const DashboardSection = () => {
  return (
    <section id="dashboard" className="py-20 px-4 bg-slate-900 text-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="md:w-1/2 text-left">
          <h2 className="text-3xl font-bold mb-6">Insights at a Glance</h2>
          <p className="text-lg text-blue-100 mb-6">
            You're part of the journey too. Monitor daily activity, celebrate milestones, and identify areas where they might need a helping hand with our comprehensive parent dashboard.
          </p>
          <ul className="space-y-4 list-none pl-0">
            <li className="flex items-center gap-3">
              <span className="bg-green-500 p-1 rounded-full text-xs">✓</span> Time Spent Tracking
            </li>
            <li className="flex items-center gap-3">
              <span className="bg-green-500 p-1 rounded-full text-xs">✓</span> Skills Mastered Reports
            </li>
            <li className="flex items-center gap-3">
              <span className="bg-green-500 p-1 rounded-full text-xs">✓</span> Weekly Progress Charts
            </li>
          </ul>
        </div>
        <div className="md:w-1/2 w-full">
          <div className="bg-slate-800 text-white p-6 rounded-xl shadow-2xl">
            <div className="flex justify-between items-center mb-6 border-b border-slate-700 pb-4">
              <h3 className="font-bold text-lg">Tommy's Progress</h3>
              <span className="text-sm text-slate-400">Last 7 Days</span>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Shapes</span>
                  <span className="font-bold text-green-600">Mastered</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{width: '100%'}}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Counting</span>
                  <span className="font-bold text-blue-600">In Progress (80%)</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full">
                  <div className="h-2 bg-blue-500 rounded-full" style={{width: '80%'}}></div>
                </div>
              </div>
              <div className="p-4 bg-slate-700 rounded-lg mt-4 text-center">
                <p className="text-sm font-bold text-blue-200">Today's Activity</p>
                <p className="text-2xl font-bold">15m</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardSection;