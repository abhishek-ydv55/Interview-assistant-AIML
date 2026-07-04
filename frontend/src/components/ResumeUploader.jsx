import { useState } from 'react';
import { uploadResume } from '../services/api';

function ResumeUploader({ darkMode, onAnalysisComplete }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Please choose a PDF resume.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setLoading(true);
    setMessage('');

    try {
      const response = await uploadResume(formData);
      onAnalysisComplete(response.data.analysis);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Something went wrong while uploading the resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`rounded-3xl border p-6 shadow-sm ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
      <h2 className="text-xl font-semibold">Upload Resume</h2>
      <p className="mt-2 text-sm text-slate-400">Upload a PDF resume to generate a tailored interview prep experience.</p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} className="w-full rounded-xl border border-slate-600 p-3" />
        <button disabled={loading} className="w-full rounded-full bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-70">
          {loading ? 'Uploading...' : 'Analyze Resume'}
        </button>
      </form>
      {message && <p className="mt-4 text-sm text-blue-400">{message}</p>}
    </div>
  );
}

export default ResumeUploader;
