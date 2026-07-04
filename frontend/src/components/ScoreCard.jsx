function ScoreCard({ score, feedback, darkMode }) {
  return (
    <div className={`rounded-3xl border p-6 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
      <p className="text-sm text-slate-400">Current evaluation</p>
      <div className="mt-2 flex items-end gap-2">
        <span className="text-4xl font-bold text-blue-500">{score}</span>
        <span className="text-lg text-slate-400">/ 10</span>
      </div>
      <p className="mt-4 text-sm text-slate-400">{feedback}</p>
    </div>
  );
}

export default ScoreCard;
