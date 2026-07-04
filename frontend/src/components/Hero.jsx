function Hero({ darkMode }) {
  return (
    <section className={`rounded-3xl border p-8 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="mb-3 text-sm font-medium text-blue-500">Resume-based interview prep</p>
          <h1 className="text-4xl font-bold">Practice smarter with AI-powered mock interviews.</h1>
          <p className="mt-4 text-lg text-slate-400">Upload your resume, get personalized questions, and receive instant feedback to sharpen your interview skills.</p>
          <div className="mt-6 flex gap-3">
            <a href="/resume-analysis" className="rounded-full bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700">Start Interview</a>
            <a href="/results" className="rounded-full border px-5 py-2 font-medium hover:bg-slate-700">View Results</a>
          </div>
        </div>
        <div className={`rounded-2xl border p-6 ${darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}>
          <h3 className="font-semibold">What you get</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>✔ Resume parsing and analysis</li>
            <li>✔ 10 tailored interview questions</li>
            <li>✔ Instant score and feedback</li>
            <li>✔ Simple reports for review</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Hero;
