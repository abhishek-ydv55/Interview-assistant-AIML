import { Link } from 'react-router-dom';

function Navbar({ darkMode, toggleTheme }) {
  return (
    <nav className={`sticky top-0 z-10 border-b ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white/80 border-slate-200'} backdrop-blur`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-lg font-semibold">AI Interview Assistant</Link>
        <div className="flex items-center gap-4">
          <Link to="/resume-analysis" className="text-sm hover:text-blue-500">Resume</Link>
          <Link to="/interview" className="text-sm hover:text-blue-500">Interview</Link>
          <button onClick={toggleTheme} className="rounded-full border px-3 py-1 text-sm">
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
