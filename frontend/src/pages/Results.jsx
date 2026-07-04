import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatTile from '../components/StatTile';
import FeatureTile from '../components/FeatureTile';
import ActionTile from '../components/ActionTile';
import { getResults } from '../services/api';

function Results() {
  const [darkMode, setDarkMode] = useState(true);
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved) {
      setDarkMode(saved === 'dark');
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await getResults();
        setResults(response.data.interviews || []);
      } catch (error) {
        console.error('Error fetching results:', error);
        setResults([]);
      }
    };
    fetchResults();
  }, []);

  // Calculate statistics
  const averageScore = results.length > 0 
    ? (results.reduce((sum, item) => sum + (item.score || 0), 0) / results.length).toFixed(1)
    : 0;
  const highestScore = results.length > 0 
    ? Math.max(...results.map(item => item.score || 0))
    : 0;
  const completedQuestions = results.length;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar darkMode={darkMode} toggleTheme={() => setDarkMode((prev) => !prev)} />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-3xl font-semibold">Interview Results</h2>
        
        {results.length === 0 ? (
          <div className="mt-6">
            <FeatureTile 
              icon="📝" 
              title="No Results Yet" 
              description="Complete the interview to see your performance dashboard." 
              darkMode={darkMode}
            />
            <div className="mt-6">
              <ActionTile 
                title="Start Interview" 
                subtitle="Begin your mock interview session" 
                icon="🎯" 
                darkMode={darkMode} 
                onClick={() => navigate('/interview')}
                primary
              />
            </div>
          </div>
        ) : (
          <>
            {/* Statistics Tiles */}
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatTile 
                value={averageScore} 
                label="Average Score" 
                icon="📊" 
                darkMode={darkMode}
              />
              <StatTile 
                value={highestScore} 
                label="Highest Score" 
                icon="🏆" 
                darkMode={darkMode}
              />
              <StatTile 
                value={completedQuestions} 
                label="Questions Completed" 
                icon="✅" 
                darkMode={darkMode}
              />
              <StatTile 
                value="10" 
                label="Total Questions" 
                icon="❓" 
                darkMode={darkMode}
              />
            </div>

            {/* Performance Insights */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Performance Insights</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <FeatureTile 
                  icon="💡" 
                  title="Overall Performance" 
                  description={averageScore >= 7 ? "Excellent performance! You're well-prepared." : averageScore >= 5 ? "Good performance with room for improvement." : "Keep practicing to improve your skills."} 
                  darkMode={darkMode}
                />
                <FeatureTile 
                  icon="🎯" 
                  title="Recommendation" 
                  description={averageScore >= 7 ? "You're ready for real interviews!" : "Focus on areas with lower scores to improve."} 
                  darkMode={darkMode}
                />
              </div>
            </div>

            {/* Question Results as Tiles */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Question-by-Question Results</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {results.map((item, index) => (
                  <div key={index} className={`rounded-2xl border p-5 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-blue-500">Q{index + 1}</span>
                      <span className={`rounded-full px-3 py-1 text-sm text-white ${item.score >= 7 ? 'bg-green-600' : item.score >= 5 ? 'bg-yellow-600' : 'bg-red-600'}`}>
                        Score: {item.score}
                      </span>
                    </div>
                    <h4 className="font-semibold">{item.question}</h4>
                    <p className="mt-2 text-sm text-slate-400 line-clamp-2">{item.answer}</p>
                    <p className="mt-3 text-sm text-slate-400">{item.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Tiles */}
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <ActionTile 
                title="Practice Again" 
                subtitle="Start a new interview session" 
                icon="🔄" 
                darkMode={darkMode} 
                onClick={() => navigate('/interview')}
              />
              <ActionTile 
                title="Upload New Resume" 
                subtitle="Analyze a different resume" 
                icon="📄" 
                darkMode={darkMode} 
                onClick={() => navigate('/resume-analysis')}
              />
            </div>
          </>
        )}
      </main>
      <Footer darkMode={darkMode} />
    </div>
  );
}

export default Results;
