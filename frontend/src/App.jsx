import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [appState, setAppState] = useState('setup'); // 'setup', 'interview', 'results'
  const [sessionId, setSessionId] = useState(null);
  
  // Setup state
  const [file, setFile] = useState(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Interview state
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [questionCount, setQuestionCount] = useState(0);

  // Results state
  const [results, setResults] = useState([]);

  // Analysis / Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [topicAnalysis, setTopicAnalysis] = useState([]);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);

  const handleOpenAnalysis = async () => {
    setIsModalOpen(true);
    setLoadingAnalysis(true);
    setAnalysisError(null);
    try {
      const res = await axios.get(`${API_BASE_URL}/analyze_topics/${sessionId}`);
      setTopicAnalysis(res.data.analysis);
    } catch (err) {
      console.error(err);
      setAnalysisError("Failed to load topic proficiency analysis. Please try again.");
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Config state loaded from backend
  const [config, setConfig] = useState({
    max_questions: 10,
    min_answer_length: 5,
    max_answer_length: 10000,
    max_file_size: 10485760
  });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/config`);
        setConfig(res.data);
      } catch (err) {
        console.error("Failed to load backend config:", err);
      }
    };
    loadConfig();
  }, []);

  // --- Handlers ---

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF resume.');
      return;
    }
    if (file.size > config.max_file_size) {
      const mbLimit = (config.max_file_size / (1024 * 1024)).toFixed(1);
      setError(`File size exceeds the limit of ${mbLimit}MB.`);
      return;
    }
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('difficulty', difficulty);

    try {
      const res = await axios.post(`${API_BASE_URL}/upload`, formData);
      setSessionId(res.data.session_id);
      await fetchNextQuestion(res.data.session_id);
      setAppState('interview');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start session.');
    } finally {
      setLoading(false);
    }
  };

  const fetchNextQuestion = async (sid) => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/generate_question/${sid}`);
      if (res.data.is_finished) {
        await fetchResults(sid);
      } else {
        setCurrentQuestion(res.data);
        setQuestionCount(prev => prev + 1);
        setAnswer('');
      }
    } catch (err) {
      setError('Failed to fetch next question.');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (answer.trim() === '') {
        setError('Please provide an answer.');
        return;
    }
    if (answer.length < config.min_answer_length) {
        setError(`Answer is too short. Minimum required length is ${config.min_answer_length} characters.`);
        return;
    }
    if (answer.length > config.max_answer_length) {
        setError(`Answer must be under ${config.max_answer_length} characters.`);
        return;
    }
    setError(null);
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/submit_answer`, {
        question_id: currentQuestion.question_id,
        user_answer: answer
      });
      await fetchNextQuestion(sessionId);
    } catch (err) {
      setError('Failed to submit answer.');
      setLoading(false);
    }
  };

  const fetchResults = async (sid) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/results/${sid}`);
      setResults(res.data.results);
      setAppState('results');
    } catch (err) {
      setError('Failed to load results.');
    }
  };

  // --- Renderers ---

  if (appState === 'setup') {
    return (
      <div className="app-container">
        <div className="bg-orb orb-1"></div>
        <div className="bg-orb orb-2"></div>
        <div className="bg-orb orb-3"></div>
        <div className="container">
          <div className="header">
            <h1>AI Interview Assistant</h1>
            <p>Upload your resume and select a difficulty to start your personalized interview.</p>
          </div>
          <div className="glass-card">
            <form onSubmit={handleFileUpload}>
              <div className="input-group">
                <label>Resume (PDF) <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>(Max: {(config.max_file_size / (1024 * 1024)).toFixed(0)}MB)</span></label>
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={(e) => setFile(e.target.files[0])} 
                />
              </div>
              <div className="input-group">
                <label>Difficulty</label>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              {error && <p style={{color: '#ef4444', marginBottom: '1rem'}}>{error}</p>}
              <button type="submit" disabled={loading}>
                {loading ? 'Starting...' : 'Start Interview'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (appState === 'interview') {
    return (
      <div className="app-container">
        <div className="bg-orb orb-1"></div>
        <div className="bg-orb orb-2"></div>
        <div className="bg-orb orb-3"></div>
        <div className="container">
          <div className="header">
            <h1>Interview in Progress</h1>
            <p>Question {questionCount} of {config.max_questions}</p>
          </div>
          <div className="glass-card">
            {loading && !currentQuestion ? (
              <div style={{textAlign: 'center', padding: '2rem'}}>
                <p>Analyzing resume & generating question...</p>
              </div>
            ) : (
              <form onSubmit={submitAnswer}>
                <div className="input-group">
                  <label style={{fontSize: '1.2rem', color: '#f8fafc', marginBottom: '1rem'}}>
                    {currentQuestion?.question_text}
                  </label>
                  <textarea 
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer here..."
                    maxLength={config.max_answer_length}
                  />
                  <small style={{color: 'var(--text-secondary)', alignSelf: 'flex-end'}}>
                    {answer.length}/{config.max_answer_length} characters (min: {config.min_answer_length})
                  </small>
                </div>
                {error && <p style={{color: '#ef4444', marginBottom: '1rem'}}>{error}</p>}
                <button type="submit" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Answer'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (appState === 'results') {
    const chartData = results.map((r, i) => ({
      name: `Q${i + 1}`,
      score: r.score
    }));

    const averageScore = results.length > 0 
      ? (results.reduce((acc, curr) => acc + curr.score, 0) / results.length).toFixed(1)
      : 0;

    const avg = parseFloat(averageScore);
    let scoreComment = "";
    if (avg >= 8.5) {
      scoreComment = "👑 Master Class (Outstanding Performance!)";
    } else if (avg >= 7.0) {
      scoreComment = "🌟 Senior Level (Great Potential!)";
    } else if (avg >= 5.0) {
      scoreComment = "📈 Professional (Solid Performance!)";
    } else {
      scoreComment = "📚 Learning Path (Keep Practicing & Learning!)";
    }

    const perfClass = avg >= 6.8 ? 'perf-good' : avg >= 5.0 ? 'perf-average' : 'perf-poor';

    return (
      <div className={`app-container ${perfClass}`}>
        <div className="bg-orb orb-1"></div>
        <div className="bg-orb orb-2"></div>
        <div className="bg-orb orb-3"></div>
        <div className="container" style={{maxWidth: '900px'}}>
        <div className="header">
          <h1 style={{fontSize: '2.8rem', background: 'linear-gradient(to right, #c084fc, #60a5fa, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
            🎉 Interview Complete! 🚀
          </h1>
          <p style={{fontSize: '1.1rem'}}>Thank you for taking the interview. Here is your full performance evaluation summary.</p>
        </div>

        {/* Overall Score Card Tile */}
        <div className="overall-score-tile">
          <span className="score-title">🏆 Overall Performance</span>
          <span className="score-number">
            {averageScore}
            <span className="score-number-max">/10</span>
          </span>
          <span className="score-comment">{scoreComment}</span>
          
          <button 
            onClick={handleOpenAnalysis}
            className="secondary-button"
            style={{
              marginTop: '1.25rem', 
              padding: '0.6rem 1.25rem', 
              fontSize: '0.95rem',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.05)',
              color: '#f8fafc',
              cursor: 'pointer',
              display: 'inline-flex',
              width: 'auto'
            }}
          >
            🔍 Analyze Needs for Improvement
          </button>
        </div>

        {/* Visualized Score Graph Card */}
        <div className="glass-card" style={{marginBottom: '2rem', padding: '2rem'}}>
          <h2 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem'}}>
            📊 Score Overview per Question
          </h2>
          <div className="chart-container" style={{height: '320px'}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tickLine={false} />
                <YAxis domain={[0, 10]} stroke="var(--text-secondary)" tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#c084fc', fontWeight: 'bold' }}
                />
                <Bar dataKey="score" fill="url(#barGradient)" radius={[6, 6, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Question & Feedback List Card */}
        <div className="glass-card" style={{padding: '2rem'}}>
          <h2 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem'}}>
            📝 Detailed Review & Feedback
          </h2>
          {results.map((r, index) => {
            const scoreClass = r.score >= 8 ? 'high' : r.score >= 5 ? 'medium' : 'low';
            const scoreEmoji = r.score >= 8 ? '🟢 Excellent' : r.score >= 5 ? '🟡 Average' : '🔴 Needs Practice';

            return (
              <div key={index} className="result-card">
                <div className="qa-header">
                  <span className="qa-title">⚡ Question {index + 1}</span>
                  <span className="qa-badge">📖 Evaluation</span>
                </div>
                
                <div className="content-row question">
                  <h4 style={{marginBottom: '0.4rem', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1rem'}}>
                    🤖 AI Interviewer:
                  </h4>
                  <p style={{color: '#f8fafc', margin: 0, fontSize: '1.05rem', lineHeight: '1.5'}}>{r.question}</p>
                </div>
                
                <div className="content-row answer" style={{marginTop: '1.25rem'}}>
                  <h4 style={{marginBottom: '0.4rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1rem'}}>
                    💬 Your Answer:
                  </h4>
                  <p style={{margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.5', whiteSpace: 'pre-wrap'}}>
                    {r.answer || "No answer provided."}
                  </p>
                </div>

                <div className={`feedback-box ${scoreClass}`}>
                  <div className={`score-badge ${scoreClass}`}>
                    {scoreEmoji} ({r.score}/10)
                  </div>
                  <h4>💡 Key Feedback:</h4>
                  <p className="feedback-text" style={{fontSize: '0.95rem', lineHeight: '1.5'}}>{r.feedback}</p>
                </div>
              </div>
            );
          })}
          
          <button 
            style={{
              marginTop: '2rem', 
              background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)', 
              border: 'none', 
              boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
              padding: '0.9rem 2rem',
              fontSize: '1.1rem'
            }} 
            onClick={() => {
              setAppState('setup');
              setSessionId(null);
              setQuestionCount(0);
              setResults([]);
            }}
          >
            🔄 Start New Interview Session
          </button>
        </div>

        {/* Dynamic Modal for Topic Analysis and Improvement Needs */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>🔍 Topic Proficiency & Improvement Plan</h2>
                <button className="close-button" onClick={() => setIsModalOpen(false)}>&times;</button>
              </div>
              <div className="modal-body">
                {loadingAnalysis ? (
                  <div className="modal-loader">
                    <div className="spinner"></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                      AI is analyzing your performance topic-by-topic...
                    </p>
                  </div>
                ) : analysisError ? (
                  <div style={{ textAlign: 'center', padding: '1rem' }}>
                    <p style={{ color: '#ef4444' }}>{analysisError}</p>
                    <button 
                      onClick={handleOpenAnalysis}
                      style={{ width: 'auto', marginTop: '1rem', padding: '0.5rem 1rem' }}
                    >
                      Retry Analysis
                    </button>
                  </div>
                ) : (
                  <div className="topics-list">
                    {topicAnalysis.map((topic, i) => (
                      <div key={i} className={`topic-item ${topic.needs_improvement ? 'needs-work' : 'satisfactory'}`}>
                        <div className="topic-meta">
                          <span className="topic-name">{topic.topic}</span>
                          <span className={`topic-status-badge ${topic.needs_improvement ? 'needs-work' : 'satisfactory'}`}>
                            {topic.needs_improvement ? '⚠️ Improvement Recommended' : '✅ Proficient'}
                          </span>
                        </div>
                        <div className="topic-details">
                          <span className="topic-score">
                            Score: <strong>{topic.score}/10</strong> | Proficiency: <strong>{topic.proficiency}</strong>
                          </span>
                          <p className="topic-reason" style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                            {topic.reason}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
      </div>
    );
  }

  return null;
}

export default App;
