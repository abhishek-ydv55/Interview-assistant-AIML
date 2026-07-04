import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import QuestionCard from '../components/QuestionCard';
import AnswerInput from '../components/AnswerInput';
import ScoreCard from '../components/ScoreCard';
import Loader from '../components/Loader';
import Footer from '../components/Footer';
import ProgressTile from '../components/ProgressTile';
import ActionTile from '../components/ActionTile';
import FeatureTile from '../components/FeatureTile';
import { generateQuestions, evaluateAnswer } from '../services/api';

function Interview() {
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [answerByIndex, setAnswerByIndex] = useState({});
  const [history, setHistory] = useState([]);
  const [currentScore, setCurrentScore] = useState(null);
  const [currentFeedback, setCurrentFeedback] = useState('');
  const [strengths, setStrengths] = useState([]);
  const [weaknesses, setWeaknesses] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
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

  const loadNextQuestion = async (nextHistory = history) => {
    setLoading(true);
    try {
      const response = await generateQuestions({ history: nextHistory });
      const question = response.data.question || 'Can you walk me through one of the projects from your resume?';
      setQuestionHistory((prev) => [...prev, { question }]);
      setCurrentQuestionIndex((prev) => prev + 1);
    } catch (error) {
      setQuestionHistory((prev) => [...prev, { question: 'Can you walk me through one of the projects from your resume?' }]);
      setCurrentQuestionIndex((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNextQuestion([]);
  }, []);

  const currentQuestion = questionHistory[currentQuestionIndex]?.question || '';

  const handleAnswerSubmit = async () => {
    if (!answerByIndex[currentQuestionIndex]?.trim()) return;

    setSubmitting(true);
    try {
      const entry = {
        question: currentQuestion,
        answer: answerByIndex[currentQuestionIndex],
      };
      const nextHistory = [...history, entry];
      const response = await evaluateAnswer({ question: currentQuestion, answer: answerByIndex[currentQuestionIndex], history: nextHistory });
      const evaluation = response.data;
      setCurrentScore(evaluation.score || 0);
      setCurrentFeedback(evaluation.feedback || '');
      setStrengths(evaluation.strengths || []);
      setWeaknesses(evaluation.weaknesses || []);
      const updatedHistory = [...nextHistory, {
        question: currentQuestion,
        answer: answerByIndex[currentQuestionIndex],
        score: evaluation.score || 0,
        feedback: evaluation.feedback || '',
        strengths: evaluation.strengths || [],
        weaknesses: evaluation.weaknesses || [],
      }];
      setHistory(updatedHistory);
      if (updatedHistory.length >= 10) {
        setIsComplete(true);
      } else {
        await loadNextQuestion(updatedHistory);
      }
    } catch (error) {
      setCurrentScore(6);
      setCurrentFeedback('Evaluation service is unavailable, but your answer is recorded.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleNext = async () => {
    if (currentQuestionIndex < questionHistory.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }
    if (!isComplete) {
      await loadNextQuestion(history);
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Navbar darkMode={darkMode} toggleTheme={() => setDarkMode((prev) => !prev)} />
      <main className="mx-auto max-w-6xl px-4 py-10">
        {loading && currentQuestionIndex < 0 ? (
          <Loader message="Generating your first personalized question..." />
        ) : (
          <>
            {/* Progress Tile */}
            <div className="mb-6">
              <ProgressTile 
                title="Interview Progress" 
                progress={history.length} 
                total={10} 
                darkMode={darkMode}
                color="blue"
              />
            </div>

            {/* Question Navigation Tiles */}
            <div className="mb-6 grid gap-3 md:grid-cols-5 lg:grid-cols-10">
              {questionHistory.map((_, idx) => (
                <div 
                  key={idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`rounded-lg border p-3 text-center cursor-pointer transition-all hover:scale-105 ${
                    idx === currentQuestionIndex 
                      ? 'bg-blue-600 border-blue-600 text-white' 
                      : darkMode 
                        ? 'border-slate-700 bg-slate-800 hover:border-blue-500' 
                        : 'border-slate-200 bg-white hover:border-blue-500'
                  }`}
                >
                  <span className="text-sm font-medium">Q{idx + 1}</span>
                </div>
              ))}
            </div>

            <QuestionCard question={currentQuestion} index={currentQuestionIndex} darkMode={darkMode} />
            
            <div className="mt-6 grid gap-6 lg:grid-cols-[2fr,1fr]">
              <div className="space-y-4">
                <AnswerInput value={answerByIndex[currentQuestionIndex] || ''} onChange={(value) => {
                  setAnswerByIndex((prev) => ({ ...prev, [currentQuestionIndex]: value }));
                }} darkMode={darkMode} />
                
                {/* Action Tiles for Navigation */}
                <div className="grid gap-3 md:grid-cols-3">
                  <ActionTile 
                    title="Previous" 
                    subtitle="Go to last question" 
                    icon="⬅️" 
                    darkMode={darkMode} 
                    onClick={handlePrevious}
                  />
                  <ActionTile 
                    title="Next" 
                    subtitle="Move to next question" 
                    icon="➡️" 
                    darkMode={darkMode} 
                    onClick={handleNext}
                  />
                  <ActionTile 
                    title="Submit Answer" 
                    subtitle={submitting ? 'Evaluating...' : 'Get feedback'} 
                    icon="✅" 
                    darkMode={darkMode} 
                    onClick={handleAnswerSubmit}
                    primary
                  />
                </div>
              </div>
              
              <div className="space-y-3">
                <ScoreCard score={currentScore ?? 0} feedback={currentFeedback || 'Submit an answer to see your evaluation.'} darkMode={darkMode} />
                
                {/* Strengths and Weaknesses as Feature Tiles */}
                {strengths.length > 0 && (
                  <FeatureTile 
                    icon="💪" 
                    title="Strengths" 
                    description={strengths.slice(0, 2).join(', ')} 
                    darkMode={darkMode}
                  />
                )}
                {weaknesses.length > 0 && (
                  <FeatureTile 
                    icon="🎯" 
                    title="Areas to Improve" 
                    description={weaknesses.slice(0, 2).join(', ')} 
                    darkMode={darkMode}
                  />
                )}
              </div>
            </div>
            
            <div className="mt-6 flex gap-3">
              <button onClick={() => navigate('/results')} className="rounded-full bg-blue-600 px-5 py-2 font-medium text-white">View Results</button>
              {isComplete && <span className="rounded-full border px-3 py-2 text-sm">Interview flow completed</span>}
            </div>
          </>
        )}
      </main>
      <Footer darkMode={darkMode} />
    </div>
  );
}

export default Interview;
