function AnswerInput({ value, onChange, darkMode }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows="8"
      placeholder="Write your answer here..."
      className={`w-full rounded-2xl border p-4 outline-none ${darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-50'}`}
    />
  );
}

export default AnswerInput;
