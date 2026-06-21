import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { resumeAPI, analysisAPI } from '../services/api';
import { 
  TrendingUp, Plus, FileText, Sparkles, Trash2, 
  ExternalLink, Target, Calendar, Award, ShieldAlert 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, 
  YAxis, Tooltip, CartesianGrid 
} from 'recharts';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resumesRes, analysesRes] = await Promise.all([
        resumeAPI.getAll(),
        analysisAPI.getHistory()
      ]);
      setResumes(resumesRes.data);
      setAnalyses(analysesRes.data);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteResume = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to delete this resume? This will delete all associated analysis history.')) {
      return;
    }

    try {
      await resumeAPI.delete(id);
      fetchData(); // Refresh list
    } catch (err) {
      alert('Failed to delete resume: ' + (err.response?.data?.error || err.message));
    }
  };

  // Compute stats
  const totalResumes = resumes.length;
  const avgScore = analyses.length > 0 
    ? Math.round(analyses.reduce((sum, item) => sum + item.atsScore, 0) / analyses.length) 
    : 0;
  const highestScore = analyses.length > 0 
    ? Math.max(...analyses.map(item => item.atsScore)) 
    : 0;

  // Chart data mapping
  const chartData = [...analyses]
    .reverse() // Oldest first
    .map(item => ({
      date: new Date(item.analysisDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      score: item.atsScore,
      name: item.resumeFilename
    }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Your Dashboard</h1>
          <p className="text-slate-400 mt-1">Monitor and improve your application materials using AI metrics</p>
        </div>
        <Link 
          to="/upload" 
          className="flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold shadow-lg shadow-primary-600/25 hover:shadow-primary-600/35 hover:scale-[1.02] active:scale-95 transition-all duration-200 self-start md:self-auto"
        >
          <Plus size={18} />
          <span>Upload Resume</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-center gap-3">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between group hover:border-slate-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-mono">Total Resumes</span>
            <h3 className="text-3xl font-black text-white">{totalResumes}</h3>
          </div>
          <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-primary-400 group-hover:scale-105 transition-transform">
            <FileText size={22} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between group hover:border-slate-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-mono">Average ATS Score</span>
            <h3 className="text-3xl font-black text-white">{avgScore} <span className="text-sm font-normal text-slate-400">/ 100</span></h3>
          </div>
          <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-emerald-400 group-hover:scale-105 transition-transform">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between group hover:border-slate-700/80 transition-all">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-mono">Highest Score</span>
            <h3 className="text-3xl font-black text-white">{highestScore} <span className="text-sm font-normal text-slate-400">/ 100</span></h3>
          </div>
          <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-indigo-400 group-hover:scale-105 transition-transform">
            <Award size={22} />
          </div>
        </div>
      </div>

      {/* Analytics chart and Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recharts Area Chart */}
        <div className="glass-panel p-6 rounded-3xl lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-white">Score Improvements Over Time</h3>
            <p className="text-xs text-slate-400">Tracks how your ATS optimization efforts affect overall scores</p>
          </div>
          <div className="h-64 mt-6">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#f8fafc' 
                    }} 
                  />
                  <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#scoreColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 border border-dashed border-slate-800 rounded-2xl p-6">
                <TrendingUp size={36} className="mb-2 opacity-30" />
                <span className="text-sm">Not enough data to map trends. Upload and analyze a resume first.</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Tools Panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl h-full flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">AI Career Toolkit</h3>
              <p className="text-xs text-slate-400 mb-6">Advanced features to customize your application materials</p>
            </div>
            
            <div className="space-y-4 flex-1">
              <Link 
                to="/match" 
                className="flex items-center gap-3.5 p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl hover:bg-slate-900 transition-all hover:border-slate-700/80 group"
              >
                <div className="bg-primary-500/10 p-2.5 rounded-xl border border-primary-500/20 text-primary-400 group-hover:scale-105 transition-transform">
                  <Target size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Job Description Matcher</h4>
                  <p className="text-xs text-slate-400">Match resume keywords & find gaps</p>
                </div>
              </Link>

              <Link 
                to="/prep" 
                className="flex items-center gap-3.5 p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl hover:bg-slate-900 transition-all hover:border-slate-700/80 group"
              >
                <div className="bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20 text-indigo-400 group-hover:scale-105 transition-transform">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Interview prep & documents</h4>
                  <p className="text-xs text-slate-400">Cover letters & custom AI interview prep</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Table Grid */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="text-lg font-bold text-white mb-1">Uploaded Resumes</h3>
        <p className="text-xs text-slate-400 mb-6">View, analyze, or delete your uploaded documents</p>

        {resumes.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl">
            <FileText size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 text-sm font-medium">No resumes found</p>
            <p className="text-slate-500 text-xs mt-1">Upload a PDF file to begin the analysis</p>
            <Link to="/upload" className="inline-block mt-4 text-xs font-semibold px-4 py-2 bg-primary-600/20 text-primary-400 border border-primary-500/30 rounded-lg hover:bg-primary-600 hover:text-white transition-all">
              Upload Now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-slate-400 font-mono text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Filename</th>
                  <th className="py-3 px-4 font-semibold">Upload Date</th>
                  <th className="py-3 px-4 font-semibold">ATS Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {resumes.map((resume) => {
                  // Find if we have an analysis for this resume
                  const matchedAnalysis = analyses.find(a => a.resumeId === resume.id);
                  return (
                    <tr key={resume.id} className="hover:bg-slate-900/30 transition-colors group">
                      <td className="py-4 px-4 font-medium text-slate-200 flex items-center gap-2.5">
                        <FileText size={18} className="text-primary-400" />
                        <span className="truncate max-w-[200px] sm:max-w-xs">{resume.filename}</span>
                      </td>
                      <td className="py-4 px-4 text-slate-400 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} className="opacity-60" />
                          {new Date(resume.uploadDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {matchedAnalysis ? (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            matchedAnalysis.atsScore >= 80 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : matchedAnalysis.atsScore >= 60 
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            Score: {matchedAnalysis.atsScore}%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800/80 text-slate-400 border border-slate-700/60">
                            Unanalyzed
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {matchedAnalysis ? (
                            <Link 
                              to={`/analysis/${resume.id}`}
                              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                              title="View Analysis"
                            >
                              <ExternalLink size={16} />
                            </Link>
                          ) : (
                            <button
                              onClick={() => navigate(`/analysis/${resume.id}`)}
                              className="px-3 py-1 bg-primary-600/10 hover:bg-primary-600 text-primary-400 hover:text-white border border-primary-500/20 rounded-lg text-xs font-semibold transition-all"
                            >
                              Analyze
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDeleteResume(resume.id, e)}
                            className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
