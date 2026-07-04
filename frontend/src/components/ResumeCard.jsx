function ResumeCard({ title, items, darkMode }) {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-3 space-y-2 text-sm text-slate-400">
        {items && items.length > 0 ? items.map((item) => <p key={item}>• {item}</p>) : <p>No data available.</p>}
      </div>
    </div>
  );
}

export default ResumeCard;
