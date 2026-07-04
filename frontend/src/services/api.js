import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export const uploadResume = (formData) => api.post('/upload-resume', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

export const analyzeResume = (data) => api.post('/analyze-resume', data);
export const generateQuestions = (payload = {}) => api.post('/generate-questions', payload);
export const evaluateAnswer = (payload) => api.post('/evaluate-answer', payload);
export const getResults = () => api.get('/results');
export const getDashboardStats = () => api.get('/dashboard-stats');
export const getResumeStats = (resumeId) => api.get(`/resume-stats/${resumeId}`);
