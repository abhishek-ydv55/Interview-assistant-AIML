function ActionTile({ title, subtitle, icon, darkMode, onClick, primary = false }) {
  return (
    <div 
      onClick={onClick}
      className={`rounded-2xl border p-6 shadow-sm transition-all hover:scale-105 hover:shadow-md cursor-pointer ${primary ? 'bg-blue-600 border-blue-600 text-white' : ''} ${!primary && darkMode ? 'border-slate-700 bg-slate-800 hover:border-blue-500' : ''} ${!primary && !darkMode ? 'border-slate-200 bg-white hover:border-blue-500' : ''}`}
    >
      <div className="flex items-center gap-4">
        <div className="text-3xl">{icon}</div>
        <div>
          <h3 className="font-semibold text-lg">{title}</h3>
          <p className={`mt-1 text-sm ${primary ? 'text-blue-100' : 'text-slate-400'}`}>{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export default ActionTile;
