function ProgressTile({ title, progress, total, darkMode, color = 'blue' }) {
  const percentage = Math.round((progress / total) * 100);
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className={`rounded-2xl border p-6 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-sm font-medium text-slate-400">{progress}/{total}</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-3">
        <div 
          className={`${colorClasses[color]} h-3 rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="mt-3 text-sm text-slate-400">{percentage}% complete</p>
    </div>
  );
}

export default ProgressTile;
