import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../services/api';
import { 
  Sparkles, FileText, BookOpen, AlertCircle, Copy, 
  Check, ArrowRight, ChevronDown, ChevronUp, RefreshCw, Cpu 
} from 'lucide-react';

const PrepAndDocs = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Tabs state
  const defaultTab = searchParams.get('tab') || 'interview';
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Core selector states
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  
  // Interview Prep states
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [questions, setQuestions] = useState(null);
  const [openQuestionIndex, setOpenQuestionIndex] = useState(null);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [interviewError, setInterviewError] = useState('');

  // Cover Letter states
  const [jobDescription, setJobDescription] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [letterError, setLetterError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const initPage = async () => {
      try {
        const response = await resumeAPI.getAll();
        setResumes(response.data);
        
        // Retrieve redirect values from Job Matcher if they exist
        const storedResumeId = sessionStorage.getItem('prep_resume_id');
        const storedJD = sessionStorage.getItem('prep_job_description');

        if (storedResumeId) {
          setSelectedResumeId(storedResumeId);
          // Clean storage so it doesn't persist across fresh entries
          sessionStorage.removeItem('prep_resume_id');
        } else if (response.data.length > 0) {
          setSelectedResumeId(response.data[0].id.toString());
        }

        if (storedJD) {
          setJobDescription(storedJD);
          sessionStorage.removeItem('prep_job_description');
        }
      } catch (err) {
        console.error(err);
      }
    };
    initPage();
  }, []);

  const handleGenerateInterview = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !targetRole.trim()) return;

    setGeneratingQuestions(true);
    setInterviewError('');
    setQuestions(null);
    setOpenQuestionIndex(null);

    try {
      const response = await analysisAPI.generateInterviewPrep(Number(selectedResumeId), targetRole);
      setQuestions(response.data);
      if (response.data.length > 0) {
        setOpenQuestionIndex(0); // Open first question automatically
      }
    } catch (err) {
      console.error(err);
      setInterviewError(err.response?.data?.error || 'Failed to generate interview questions.');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const handleGenerateLetter = async (e) => {
    e.preventDefault();
    if (!selectedResumeId || !jobDescription.trim()) return;

    setGeneratingLetter(true);
    setLetterError('');
    setCoverLetter('');

    try {
      const response = await analysisAPI.generateCoverLetter(Number(selectedResumeId), jobDescription);
      setCoverLetter(response.data.coverLetter);
    } catch (err) {
      console.error(err);
      setLetterError(err.response?.data?.error || 'Failed to generate cover letter.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const copyToClipboard = () => {
    if (!coverLetter) return;
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
          <Sparkles className="text-primary-500 animate-pulse-subtle" size={28} />
          <span>Interview Prep & AI Toolkit</span>
        </h1>
        <p className="text-slate-400 mt-1">Acquire technical and behavioral preps customized for your profile</p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-800/80 bg-slate-950/40 p-1 rounded-2xl max-w-sm">
        <button
          onClick={() => setActiveTab('interview')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'interview' 
              ? 'bg-primary-600 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen size={14} />
          <span>Interview Prep</span>
        </button>
        <button
          onClick={() => setActiveTab('cover-letter')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'cover-letter' 
              ? 'bg-primary-600 text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText size={14} />
          <span>Cover Letter</span>
        </button>
      </div>

      {/* Active Tab Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Left configurations */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl">
          <h3 className="text-base font-bold text-white mb-4">Configurations</h3>
          
          <div className="space-y-5">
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

            {activeTab === 'interview' ? (
              <form onSubmit={handleGenerateInterview} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Target Role / Title</label>
                  <input
                    type="text"
                    required
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="E.g. Java Web Developer"
                    className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={generatingQuestions || resumes.length === 0}
                  className="w-full py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  {generatingQuestions ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                  ) : (
                    <>
                      <span>Generate Prep</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleGenerateLetter} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Job Requirements</label>
                  <textarea
                    required
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows={8}
                    placeholder="Paste target job requirements details..."
                    className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-650 focus:outline-none focus:border-primary-500 text-xs leading-relaxed"
                  />
                </div>
                <button
                  type="submit"
                  disabled={generatingLetter || resumes.length === 0 || !jobDescription.trim()}
                  className="w-full py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                >
                  {generatingLetter ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                  ) : (
                    <>
                      <span>Draft Letter</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Output details */}
        <div className="lg:col-span-3">
          {activeTab === 'interview' ? (
            <div className="space-y-4">
              {generatingQuestions ? (
                <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
                  <h3 className="text-base font-bold text-white">AI Recruiting Engine active...</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">Drafting technical review checkpoints and preparing conceptual sample answers...</p>
                </div>
              ) : interviewError ? (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-center gap-2.5 text-xs">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{interviewError}</span>
                </div>
              ) : questions ? (
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                    <Cpu size={16} className="text-primary-400" />
                    <span>Mock Interview Prep: {targetRole}</span>
                  </h3>
                  
                  <div className="space-y-3">
                    {questions.map((q, idx) => (
                      <div key={idx} className="glass-panel rounded-2xl overflow-hidden">
                        <button
                          onClick={() => setOpenQuestionIndex(openQuestionIndex === idx ? null : idx)}
                          className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-900/30 transition-colors"
                        >
                          <div className="space-y-1">
                            <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              q.type === 'Technical' 
                                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {q.type}
                            </span>
                            <h4 className="text-sm font-semibold text-slate-200 mt-1">{q.question}</h4>
                          </div>
                          {openQuestionIndex === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        
                        {openQuestionIndex === idx && (
                          <div className="px-4 pb-4 pt-1 bg-slate-950/40 border-t border-slate-800/40">
                            <h5 className="text-xs font-bold text-primary-400 uppercase tracking-wider mb-1">Recommended Response</h5>
                            <p className="text-xs text-slate-300 leading-relaxed font-sans">{q.sampleAnswer}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-12 rounded-3xl text-center border border-dashed border-slate-850 text-slate-500 min-h-[300px] flex flex-col justify-center items-center">
                  <BookOpen size={44} className="mb-3 opacity-30" />
                  <p className="text-sm font-semibold text-slate-400">Ready to generate prep questions</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">Select your resume and enter a target role to trigger custom questions</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {generatingLetter ? (
                <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
                  <h3 className="text-base font-bold text-white">AI Writing Engine drafting...</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">Reviewing experience nodes to align strengths and output formatting...</p>
                </div>
              ) : letterError ? (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-center gap-2.5 text-xs">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{letterError}</span>
                </div>
              ) : coverLetter ? (
                <div className="glass-panel rounded-3xl overflow-hidden p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <h3 className="text-sm font-bold text-slate-100">Tailored Cover Letter Draft</h3>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-all"
                    >
                      {copied ? (
                        <>
                          <Check size={14} className="text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-slate-950/60 p-5 rounded-2xl text-xs font-serif leading-relaxed text-slate-200 whitespace-pre-wrap max-h-[420px] overflow-y-auto border border-slate-800">
                    {coverLetter}
                  </pre>
                </div>
              ) : (
                <div className="glass-panel p-12 rounded-3xl text-center border border-dashed border-slate-850 text-slate-500 min-h-[300px] flex flex-col justify-center items-center">
                  <FileText size={44} className="mb-3 opacity-30" />
                  <p className="text-sm font-semibold text-slate-400">Ready to draft cover letter</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">Select your resume and input job requirements to start the writer</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PrepAndDocs;
