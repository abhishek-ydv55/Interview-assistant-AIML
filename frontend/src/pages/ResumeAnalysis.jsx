import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ResumeUploader from '../components/ResumeUploader';
import ResumeCard from '../components/ResumeCard';
import Footer from '../components/Footer';
import FeatureTile from '../components/FeatureTile';
import ActionTile from '../components/ActionTile';
import StatTile from '../components/StatTile';

function ResumeAnalysis() {
  const [darkMode, setDarkMode] = useState(true);
  const [analysis, setAnalysis] = useState(null);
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

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar darkMode={darkMode} toggleTheme={() => setDarkMode((prev) => !prev)} />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <ResumeUploader darkMode={darkMode} onAnalysisComplete={setAnalysis} />
        
        {analysis && (
          <>
            {/* Quick Stats Tiles */}
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatTile 
                value={analysis.skills?.length || 0} 
                label="Skills Identified" 
                icon="🎯" 
                darkMode={darkMode}
              />
              <StatTile 
                value={analysis.projects?.length || 0} 
                label="Projects Found" 
                icon="📁" 
                darkMode={darkMode}
              />
              <StatTile 
                value={analysis.strengths?.length || 0} 
                label="Key Strengths" 
                icon="💪" 
                darkMode={darkMode}
              />
              <StatTile 
                value={analysis.suggestions?.length || 0} 
                label="Improvement Tips" 
                icon="💡" 
                darkMode={darkMode}
              />
            </div>

            {/* Analysis Results as Tiles */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Resume Analysis</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <ResumeCard title="Candidate Name" items={[analysis.name]} darkMode={darkMode} />
                <ResumeCard title="Skills" items={analysis.skills} darkMode={darkMode} />
                <ResumeCard title="Projects" items={analysis.projects} darkMode={darkMode} />
                <ResumeCard title="Education" items={[analysis.education]} darkMode={darkMode} />
                <ResumeCard title="Experience" items={[analysis.experience]} darkMode={darkMode} />
                <ResumeCard title="Strengths" items={analysis.strengths} darkMode={darkMode} />
                <ResumeCard title="Weaknesses" items={analysis.weaknesses} darkMode={darkMode} />
                <ResumeCard title="Suggestions" items={analysis.suggestions} darkMode={darkMode} />
              </div>
            </div>

            {/* Feature Tiles for Additional Insights */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">AI Insights</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <FeatureTile 
                  icon="📊" 
                  title="Resume Score" 
                  description="Your resume has been analyzed and scored based on industry standards." 
                  darkMode={darkMode}
                />
                <FeatureTile 
                  icon="🎯" 
                  title="Interview Readiness" 
                  description="Based on your profile, you're ready for technical interviews." 
                  darkMode={darkMode}
                />
              </div>
            </div>

            {/* Action Tile */}
            <div className="mt-8">
              <ActionTile 
                title="Begin Mock Interview" 
                subtitle="Start practicing with personalized questions" 
                icon="🚀" 
                darkMode={darkMode} 
                onClick={() => navigate('/interview')}
                primary
              />
            </div>
          </>
        )}
      </main>
      <Footer darkMode={darkMode} />
    </div>
  );
}

export default ResumeAnalysis;
