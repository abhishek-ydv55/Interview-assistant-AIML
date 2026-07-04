import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Footer from '../components/Footer';
import FeatureTile from '../components/FeatureTile';
import ActionTile from '../components/ActionTile';
import StatTile from '../components/StatTile';
import { getDashboardStats } from '../services/api';

function Home() {
  const [darkMode, setDarkMode] = useState(true);
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved) {
      setDarkMode(saved === 'dark');
    }
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getDashboardStats();
        setStats(response.data);
      } catch (error) {
        // Use default stats if API fails
        setStats({
          total_resumes: 10000,
          total_interviews: 50000,
          average_score: 7.5,
          recent_interviews: 1000
        });
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar darkMode={darkMode} toggleTheme={() => setDarkMode((prev) => !prev)} />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Hero darkMode={darkMode} />
        
        {/* Quick Action Tiles */}
        <section className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <ActionTile 
            title="Upload Resume" 
            subtitle="Analyze your resume with AI" 
            icon="📄" 
            darkMode={darkMode} 
            onClick={() => navigate('/resume-analysis')}
            primary
          />
          <ActionTile 
            title="Start Interview" 
            subtitle="Practice with personalized questions" 
            icon="🎯" 
            darkMode={darkMode} 
            onClick={() => navigate('/interview')}
          />
          <ActionTile 
            title="View Results" 
            subtitle="Review your performance" 
            icon="📊" 
            darkMode={darkMode} 
            onClick={() => navigate('/results')}
          />
        </section>

        {/* Feature Tiles */}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold mb-6">Key Features</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <FeatureTile 
              icon="🤖" 
              title="AI-Powered Analysis" 
              description="Advanced AI extracts insights from your resume" 
              darkMode={darkMode}
            />
            <FeatureTile 
              icon="❓" 
              title="Tailored Questions" 
              description="Get questions based on your experience" 
              darkMode={darkMode}
            />
            <FeatureTile 
              icon="✨" 
              title="Instant Feedback" 
              description="Receive real-time evaluation of your answers" 
              darkMode={darkMode}
            />
            <FeatureTile 
              icon="📈" 
              title="Progress Tracking" 
              description="Monitor your improvement over time" 
              darkMode={darkMode}
            />
          </div>
        </section>

        {/* Stats Tiles */}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold mb-6">Platform Statistics</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatTile 
              value={stats?.total_resumes ? `${stats.total_resumes}+` : '10K+'} 
              label="Resumes Analyzed" 
              icon="👥" 
              darkMode={darkMode}
              trend={12}
            />
            <StatTile 
              value={stats?.total_interviews ? `${stats.total_interviews}+` : '50K+'} 
              label="Questions Generated" 
              icon="💬" 
              darkMode={darkMode}
              trend={8}
            />
            <StatTile 
              value={stats?.average_score ? `${stats.average_score}/10` : '7.5/10'} 
              label="Average Score" 
              icon="🎉" 
              darkMode={darkMode}
              trend={5}
            />
            <StatTile 
              value={stats?.recent_interviews ? `${stats.recent_interviews}+` : '1K+'} 
              label="Recent Interviews" 
              icon="⭐" 
              darkMode={darkMode}
              trend={2}
            />
          </div>
        </section>

        {/* How It Works Tiles */}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold mb-6">How It Works</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <FeatureTile 
              icon="1️⃣" 
              title="Upload Resume" 
              description="Upload your PDF resume for AI analysis" 
              darkMode={darkMode}
            />
            <FeatureTile 
              icon="2️⃣" 
              title="Practice Interview" 
              description="Answer 10 tailored interview questions" 
              darkMode={darkMode}
            />
            <FeatureTile 
              icon="3️⃣" 
              title="Get Results" 
              description="Review detailed feedback and improve" 
              darkMode={darkMode}
            />
          </div>
        </section>
      </main>
      <Footer darkMode={darkMode} />
    </div>
  );
}

export default Home;
