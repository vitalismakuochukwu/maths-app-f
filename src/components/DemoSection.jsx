import React from 'react';

const DemoSection = () => {
  return (
    <section id="demo" className="py-16 px-4 bg-slate-900 text-center text-white">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-4">Experience the Magic</h2>
        <p className="text-slate-300 mb-8 max-w-2xl mx-auto">Watch how TinyMath turns abstract concepts into tangible fun. Our interactive lessons keep kids engaged for hours while they learn.</p>
        <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-2xl aspect-video flex items-center justify-center relative">
          <iframe 
            width="100%" 
            height="100%" 
            src="https://www.youtube.com/embed/ibwyHihda6A?si=uVo-zmNhhEsKb0BB" 
            title="YouTube video player" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            referrerPolicy="strict-origin-when-cross-origin" 
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </section>
  );
};

export default DemoSection;