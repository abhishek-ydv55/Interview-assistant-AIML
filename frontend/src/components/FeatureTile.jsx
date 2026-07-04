function FeatureTile({ icon, title, description, darkMode, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`rounded-2xl border p-6 shadow-sm transition-all hover:scale-105 hover:shadow-md cursor-pointer ${darkMode ? 'border-slate-700 bg-slate-800 hover:border-blue-500' : 'border-slate-200 bg-white hover:border-blue-500'}`}
    >
      <div className="mb-4 text-3xl">{icon}</div>
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
}

export default FeatureTile;
