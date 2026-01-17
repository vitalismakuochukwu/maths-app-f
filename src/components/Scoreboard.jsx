import { useProgress } from '../context/ProgressContext';

const Scoreboard = () => {
  const { stars } = useProgress();

  return (
    <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-lg border-4 border-yellow-400 mb-5 transform hover:scale-105 transition-transform">
      <span className="text-4xl">⭐</span>
      <span className="text-3xl font-bold text-yellow-500">{stars}</span>
    </div>
  );
};

export default Scoreboard;