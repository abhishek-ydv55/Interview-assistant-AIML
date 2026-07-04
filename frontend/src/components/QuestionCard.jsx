function QuestionCard({ question, index, darkMode }) {
  return (
    <div className={`rounded-3xl border p-6 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
      <p className="text-sm font-medium text-blue-500">Question {index + 1}</p>
      <h3 className="mt-2 text-xl font-semibold">{question}</h3>
    </div>
  );
}

export default QuestionCard;
