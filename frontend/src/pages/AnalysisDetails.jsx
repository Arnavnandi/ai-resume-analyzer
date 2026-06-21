import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../services/api';
import { 
  ArrowLeft, BrainCircuit, MessageSquare, Download, CheckCircle, 
  XCircle, Lightbulb, Sparkles, Send, FileText, Settings, Play 
} from 'lucide-react';

const AnalysisDetails = () => {
  const { resumeId } = useParams();
  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [activeTab, setActiveTab] = useState('summary');
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  // Chat states
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: 'Hello! I have analyzed your resume. Ask me questions like "How can I improve my project bullet points?" or "How should I structure my Java section?"' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const fetchResume = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await resumeAPI.getById(resumeId);
      setResume(response.data);
      
      // Fetch analysis history to see if an analysis already exists
      const historyRes = await analysisAPI.getHistory();
      const existing = historyRes.data.find(a => a.resumeId === Number(resumeId));
      if (existing) {
        setAnalysis(existing);
      } else {
        // Trigger auto-analysis if none exists
        await triggerAnalysis(response.data.id, 'Software Engineer');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load resume details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, [resumeId]);

  useEffect(() => {
    // Scroll chat to bottom on new messages
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const triggerAnalysis = async (rId, role) => {
    setAnalyzing(true);
    setError('');
    try {
      const response = await analysisAPI.analyze(rId, role);
      setAnalysis(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'AI Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRoleChangeSubmit = (e) => {
    e.preventDefault();
    triggerAnalysis(resume.id, targetRole);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await analysisAPI.chat(resumeId, userText);
      setChatMessages(prev => [...prev, { sender: 'ai', text: response.data.answer }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Error: Failed to fetch AI answer. Try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error && !resume) {
    return (
      <div className="space-y-4 max-w-md mx-auto text-center py-12">
        <XCircle size={48} className="mx-auto text-red-500" />
        <h2 className="text-xl font-bold text-white">Error Loading Data</h2>
        <p className="text-slate-400 text-sm">{error}</p>
        <Link to="/" className="inline-block px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 hover:text-white">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 print:space-y-4 print:p-0">
      {/* Top Header - Omit in print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link to="/" className="p-2 border border-slate-800 rounded-xl hover:bg-slate-900/60 transition-colors text-slate-400 hover:text-white">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{resume?.filename}</h1>
            <p className="text-xs text-slate-400">Uploaded on {new Date(resume?.uploadDate).toLocaleDateString()}</p>
          </div>
        </div>

        <button
          onClick={handleDownloadPDF}
          disabled={!analysis || analyzing}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white rounded-xl font-semibold transition-all text-sm disabled:opacity-50"
        >
          <Download size={16} />
          <span>Export Report</span>
        </button>
      </div>

      {/* Printable Report Header */}
      <div className="hidden print:block border-b border-slate-200 pb-4 mb-6">
        <h1 className="text-2xl font-black text-slate-950">AI Resume ATS Evaluation Report</h1>
        <p className="text-sm text-slate-600">File: {resume?.filename} | Evaluated for Role: {targetRole}</p>
        <p className="text-xs text-slate-500">Date: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Target role adjustment panel - Omit in print */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <BrainCircuit className="text-primary-400 shrink-0" size={24} />
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Optimize for Target Role</h4>
            <p className="text-xs text-slate-400">Updating the target role generates a custom keyword gap analysis</p>
          </div>
        </div>
        <form onSubmit={handleRoleChangeSubmit} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            required
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="flex-1 px-4 py-2 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-primary-500 text-sm md:w-60"
            placeholder="E.g. Java Full Stack Developer"
          />
          <button
            type="submit"
            disabled={analyzing}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold shadow-lg text-sm flex items-center gap-1.5 shrink-0"
          >
            {analyzing ? (
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
            ) : (
              <>
                <Play size={14} />
                <span>Re-Analyze</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Main Analysis and Chat split panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Side: Score & Suggestions */}
        <div className="lg:col-span-2 space-y-6 print:col-span-3">
          {analyzing ? (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
              <h3 className="text-lg font-bold text-white">AI Engine parsing details...</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">Analyzing resume ATS score, syntax structure, missing keywords, and generating roadmaps...</p>
            </div>
          ) : analysis ? (
            <div className="glass-panel rounded-3xl overflow-hidden print:border-none print:shadow-none print:bg-transparent">
              {/* ATS Gauge Header */}
              <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-slate-800/80 flex flex-col sm:flex-row items-center gap-6 print:bg-transparent print:border-b-2 print:border-slate-300 print:text-black">
                {/* Radial Gauge */}
                <div className="relative flex items-center justify-center h-28 w-28 shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" className="stroke-slate-800" strokeWidth="8" fill="transparent" />
                    <circle 
                      cx="56" 
                      cy="56" 
                      r="48" 
                      className="stroke-primary-500 transition-all duration-1000 print:stroke-slate-800" 
                      strokeWidth="8" 
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 48}
                      strokeDashoffset={2 * Math.PI * 48 * (1 - analysis.atsScore / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-white print:text-black">{analysis.atsScore}%</span>
                    <span className="text-[10px] font-mono text-slate-400 print:text-slate-700 uppercase tracking-widest">ATS Score</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-center sm:text-left">
                  <h2 className="text-xl font-bold text-white print:text-black">Resume Assessment: {analysis.atsScore >= 80 ? 'Excellent' : analysis.atsScore >= 60 ? 'Competitive' : 'Needs Optimization'}</h2>
                  <p className="text-sm text-slate-400 print:text-slate-700">Target Role: <span className="text-primary-400 font-bold print:text-black">{targetRole}</span></p>
                  <p className="text-xs text-slate-500">AI parsed your resume against current market standard matching nodes.</p>
                </div>
              </div>

              {/* Tabs selector - Omit in print */}
              <div className="flex border-b border-slate-800/80 bg-slate-950/40 px-4 print:hidden">
                {[
                  { id: 'summary', name: 'Assessment Summary', icon: FileText },
                  { id: 'skills', name: 'Skills Gap Analysis', icon: BrainCircuit },
                  { id: 'suggestions', name: 'Suggestions', icon: Lightbulb },
                  { id: 'text', name: 'Parsed Resume Text', icon: FileText }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
                      activeTab === t.id 
                        ? 'border-primary-500 text-primary-400' 
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <t.icon size={14} />
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>

              {/* Tabs Content */}
              <div className="p-6">
                {/* SUMMARY TAB */}
                {(activeTab === 'summary' || window.matchMedia('print').matches) && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-white print:text-black">Executive Summary</h3>
                      <p className="text-sm text-slate-300 leading-relaxed print:text-black">{analysis.summary}</p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-800/60 print:border-slate-300">
                      <h3 className="text-base font-bold text-white print:text-black">Next Steps to Improve</h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <li className="flex items-start gap-2.5 p-3 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-300 print:text-black">
                          <CheckCircle size={16} className="text-primary-400 shrink-0 mt-0.5" />
                          <span>Complete Keyword Optimization under Suggestions tab</span>
                        </li>
                        <li className="flex items-start gap-2.5 p-3 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-300 print:text-black">
                          <CheckCircle size={16} className="text-primary-400 shrink-0 mt-0.5" />
                          <span>Match resume against a specific target Job Description</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* SKILLS TAB */}
                {(activeTab === 'skills' || window.matchMedia('print').matches) && (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-white print:text-black">Gaps & Missing Skills</h3>
                      <p className="text-xs text-slate-400 print:text-slate-600">The following skills are highly demanded for a <span className="font-semibold">{targetRole}</span> role but missing from your resume:</p>
                      
                      <div className="flex flex-wrap gap-2 pt-2">
                        {analysis.missingSkills && analysis.missingSkills.length > 0 ? (
                          analysis.missingSkills.map((skill, index) => (
                            <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-semibold rounded-lg print:text-red-600">
                              <XCircle size={12} />
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">No major missing skills identified! Great job.</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 pt-6 border-t border-slate-800/60 print:border-slate-300">
                      <h3 className="text-base font-bold text-white print:text-black">Personalized Learning Roadmap</h3>
                      <p className="text-xs text-slate-400 print:text-slate-600">Step-by-step roadmap to acquire missing skills and showcase them:</p>
                      
                      <div className="space-y-3 pt-2">
                        {analysis.missingSkills && analysis.missingSkills.map((skill, index) => (
                          <div key={index} className="flex gap-3 items-start">
                            <div className="h-5 w-5 bg-slate-800 text-slate-400 border border-slate-700 flex items-center justify-center rounded-full text-xs font-semibold shrink-0 font-mono">
                              {index + 1}
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-slate-200 print:text-black">Learn {skill}</h4>
                              <p className="text-xs text-slate-400 print:text-slate-700 mt-0.5">Build a small mini-project (e.g. Dockerized CRUD API) and list it under Projects on your resume.</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUGGESTIONS TAB */}
                {(activeTab === 'suggestions' || window.matchMedia('print').matches) && (
                  <div className="space-y-6">
                    {analysis.suggestions && (
                      <div className="space-y-6">
                        {/* Keywords optimization */}
                        {analysis.suggestions.keywords && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-bold text-white print:text-black uppercase tracking-wider text-xs">Keywords to Integrate</h4>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {analysis.suggestions.keywords.map((kw, i) => (
                                <span key={i} className="px-2.5 py-0.5 bg-primary-500/10 text-primary-400 border border-primary-500/20 text-xs font-semibold rounded-md">
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Content improvements */}
                        {analysis.suggestions.content && (
                          <div className="space-y-3 pt-4 border-t border-slate-800/60 print:border-slate-300">
                            <h4 className="text-sm font-bold text-white print:text-black uppercase tracking-wider text-xs">Content Improvements</h4>
                            <ul className="space-y-2">
                              {analysis.suggestions.content.map((item, i) => (
                                <li key={i} className="text-sm text-slate-300 print:text-black flex items-start gap-2">
                                  <span className="text-primary-400 font-bold">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Formatting Improvements */}
                        {analysis.suggestions.formatting && (
                          <div className="space-y-3 pt-4 border-t border-slate-800/60 print:border-slate-300">
                            <h4 className="text-sm font-bold text-white print:text-black uppercase tracking-wider text-xs">Formatting Improvements</h4>
                            <ul className="space-y-2">
                              {analysis.suggestions.formatting.map((item, i) => (
                                <li key={i} className="text-sm text-slate-300 print:text-black flex items-start gap-2">
                                  <span className="text-indigo-400 font-bold">•</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* PARSED TEXT TAB */}
                {activeTab === 'text' && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-white">Extracted Resume Text</h3>
                    <p className="text-xs text-slate-400">Plain text extracted from PDF for ATS mapping:</p>
                    <pre className="bg-slate-950/60 p-4 border border-slate-800 rounded-2xl text-xs font-mono text-slate-300 overflow-y-auto max-h-96 whitespace-pre-wrap leading-relaxed">
                      {resume?.extractedText}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 glass-panel rounded-3xl">
              <FileText className="mx-auto text-slate-600 mb-3" size={32} />
              <p className="text-slate-300 font-medium">No analysis data found.</p>
              <button 
                onClick={() => triggerAnalysis(resume.id, targetRole)}
                className="mt-4 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold rounded-xl"
              >
                Trigger AI Analysis
              </button>
            </div>
          )}
        </div>

        {/* Right Side: AI Assistant Chat - Omit in print */}
        <div className="glass-panel rounded-3xl h-[560px] flex flex-col justify-between overflow-hidden print:hidden sticky top-24">
          <div className="p-4 bg-slate-900 border-b border-slate-800/80 flex items-center gap-2">
            <MessageSquare size={18} className="text-primary-400 animate-pulse-subtle" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">AI Resume Assistant</h3>
              <p className="text-[10px] text-slate-400">Ask questions about improving your resume</p>
            </div>
          </div>

          {/* Messages block */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 scroll-smooth">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex flex-col max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-primary-600 text-white rounded-br-none' 
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                }`}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-500 mt-1 font-mono">
                  {msg.sender === 'user' ? 'You' : 'Career AI'}
                </span>
              </div>
            ))}
            {chatLoading && (
              <div className="mr-auto max-w-[85%] flex items-center gap-2 text-xs text-slate-500 font-mono">
                <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary-500"></span>
                <span>AI is writing...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat input form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-slate-950/40 border-t border-slate-800/80 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask AI e.g. Rephrase my Java duties..."
              disabled={chatLoading || analyzing}
              className="flex-1 px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-primary-500 placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim() || analyzing}
              className="p-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white rounded-xl transition-all"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDetails;
