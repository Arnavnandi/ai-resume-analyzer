import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../services/api';
import { 
  Target, FileText, AlertCircle, Sparkles, CheckCircle2, 
  XCircle, Copy, Check, ArrowRight 
} from 'lucide-react';

const JobMatch = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matching, setMatching] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await resumeAPI.getAll();
        setResumes(response.data);
        if (response.data.length > 0) {
          setSelectedResumeId(response.data[0].id.toString());
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch resumes. Please upload a resume first.');
      }
    };
    fetchResumes();
  }, []);

  const handleMatch = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !jobDescription.trim()) return;

    setMatching(true);
    setError('');
    setResult(null);

    try {
      const response = await analysisAPI.matchJob(Number(selectedResumeId), jobDescription);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'AI Job matching failed. Please try again.');
    } finally {
      setMatching(false);
    }
  };

  const handleActionRedirect = (type) => {
    // Save selections to sessionStorage so that PrepAndDocs page can read them on mount
    sessionStorage.setItem('prep_resume_id', selectedResumeId);
    sessionStorage.setItem('prep_job_description', jobDescription);
    
    if (type === 'interview') {
      navigate('/prep?tab=interview');
    } else {
      navigate('/prep?tab=cover-letter');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
          <Target className="text-primary-500" size={28} />
          <span>Job Description Matcher</span>
        </h1>
        <p className="text-slate-400 mt-1">Compare your resume against a target job posting to detect skill gaps and increase interview rates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Form panel - 2 cols on lg screens */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl">
          <h3 className="text-base font-bold text-white mb-4">Comparison Settings</h3>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-xs flex items-center gap-2 mb-4">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleMatch} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase">Select Resume</label>
              {resumes.length === 0 ? (
                <div className="text-xs text-slate-500 border border-slate-800 rounded-xl p-3 bg-slate-950/40 text-center">
                  No resumes found.{' '}
                  <span onClick={() => navigate('/upload')} className="text-primary-400 underline cursor-pointer hover:text-primary-300">
                    Upload here
                  </span>
                </div>
              ) : (
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-primary-500 text-sm"
                >
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.filename}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase">Job Posting Details</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
                rows={9}
                placeholder="Paste the job requirements description here (responsibilities, skills, qualifications)..."
                className="w-full px-3.5 py-3 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500 text-xs leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={matching || resumes.length === 0 || !jobDescription.trim()}
              className="w-full py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {matching ? (
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
              ) : (
                <>
                  <span>Compare Resume</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Panel - 3 cols on lg screens */}
        <div className="lg:col-span-3 space-y-6">
          {matching ? (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4 h-full flex flex-col justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
              <h3 className="text-lg font-bold text-white">Comparing matching nodes...</h3>
              <p className="text-xs text-slate-400 max-w-xs">AI is parsing keywords, compiling strength indexes, and detecting code weaknesses...</p>
            </div>
          ) : result ? (
            <div className="glass-panel rounded-3xl overflow-hidden space-y-6 p-6">
              {/* Score header */}
              <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-800/80">
                <div className="relative h-24 w-24 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="48" cy="48" r="40" className="stroke-slate-800" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="48" 
                      cy="48" 
                      r="40" 
                      className="stroke-primary-500 transition-all duration-1000" 
                      strokeWidth="6" 
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - result.matchScore / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-xl font-black text-white">{result.matchScore}%</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">Match</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-100">Comparison Result</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {result.matchScore >= 80 
                      ? 'Excellent match! Your resume shows strong alignment with the job description.' 
                      : result.matchScore >= 60 
                        ? 'Good alignment. Some optimization of keyword layout will improve your parsing probability.' 
                        : 'Low keyword alignment. Consider adjusting your terminology to better match the posting requirements.'}
                  </p>
                </div>
              </div>

              {/* Missing keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Missing Posting Keywords</h4>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {result.missingKeywords && result.missingKeywords.length > 0 ? (
                    result.missingKeywords.map((kw, i) => (
                      <span key={i} className="px-2.5 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold rounded-md">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None detected! You have captured the core keywords.</span>
                  )}
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>Matching Strengths</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {result.strengths && result.strengths.map((str, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-400 mt-0.5">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <XCircle size={14} />
                    <span>Posting Gaps</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {result.weaknesses && result.weaknesses.map((weak, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-red-400 mt-0.5">•</span>
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Toolkit Action redirects */}
              <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => handleActionRedirect('cover')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  <Sparkles size={14} />
                  <span>Draft Tailored Cover Letter</span>
                </button>
                <button
                  onClick={() => handleActionRedirect('interview')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  <Sparkles size={14} />
                  <span>Generate Custom Interview Questions</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-3xl text-center text-slate-500 border border-dashed border-slate-850 h-full flex flex-col justify-center items-center min-h-[300px]">
              <Target size={44} className="mb-3 opacity-30" />
              <p className="text-sm font-semibold text-slate-400">No comparison results yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">Select a resume and paste a job requirements description to run analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobMatch;
