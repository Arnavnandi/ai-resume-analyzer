import React, { useState, useEffect } from 'react';
import { supportAPI } from '../services/api';
import { 
  Shield, Users, FileText, Cpu, Database, Activity, 
  Terminal, ShieldQuestion, Calendar, AlertCircle, MessageSquare 
} from 'lucide-react';

const Admin = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch admin support tickets on mount
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await supportAPI.getAllTickets();
        setTickets(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load user support tickets.');
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  // Mock platform statistics metrics
  const stats = [
    { name: 'Total Registered Users', value: '1,248', icon: Users, color: 'text-sky-400' },
    { name: 'Total Resumes Analyzed', value: '4,892', icon: FileText, color: 'text-primary-400' },
    { name: 'AI Completions Called', value: '18,482', icon: Cpu, color: 'text-indigo-400' },
    { name: 'Active Support Tickets', value: loading ? '...' : tickets.length.toString(), icon: ShieldQuestion, color: 'text-amber-400' }
  ];

  return (
    <div className="space-y-6">
      {/* Admin header */}
      <div className="flex items-center gap-3">
        <div className="bg-red-500/10 p-2.5 rounded-xl border border-red-500/20 text-red-400">
          <Shield size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-white">Admin Control Console</h1>
          <p className="text-slate-400 mt-1">Monitor server statistics, database nodes, and user support tickets</p>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">{stat.name}</span>
                <span className="text-2xl font-black text-white">{stat.value}</span>
              </div>
              <div className={`bg-slate-950/40 p-3 rounded-xl border border-slate-800 ${stat.color}`}>
                <Icon size={18} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity size={16} className="text-emerald-400" />
            <span>Service Node Status</span>
          </h3>
          
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">Database Connection</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-semibold">H2 In-Memory</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">AI Gateway (Gemini/OpenAI)</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-semibold">Online</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400">PDF Parsing Engine (Apache PDFBox)</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-semibold">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Disk Space</span>
              <span className="text-slate-200">12.4 GB / 100 GB</span>
            </div>
          </div>
        </div>

        {/* Server Logs */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Terminal size={16} className="text-primary-400" />
            <span>Active Server Logs</span>
          </h3>
          
          <pre className="bg-slate-950/60 p-4 rounded-2xl text-[10px] font-mono text-slate-400 h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-850">
            [2026-06-20 12:53:57] INFO  c.r.a.ResumeAnalyzerApplication - Starting ResumeAnalyzerApplication on port 8080{"\n"}
            [2026-06-20 12:53:57] INFO  c.z.h.HikariDataSource - Added connection: url=jdbc:h2:mem:resume_db user=SA{"\n"}
            [2026-06-20 12:54:24] INFO  c.r.a.s.i.ResumeServiceImpl - Extracted text successfully (1240 chars) for dummy_resume.pdf{"\n"}
            [2026-06-20 12:54:24] WARN  c.r.a.s.i.AIServiceImpl - AI API Key is missing. Returning heuristic simulated chat response.{"\n"}
            [2026-06-20 13:08:14] INFO  c.r.a.c.SupportController - Support ticket registered successfully
          </pre>
        </div>
      </div>

      {/* User Support Tickets Panel */}
      <div className="glass-panel p-6 rounded-3xl">
        <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
          <MessageSquare size={18} className="text-amber-400" />
          <span>User Support Tickets</span>
        </h3>
        <p className="text-xs text-slate-400 mb-6">Read and manage ticket queries submitted by system users</p>

        {loading ? (
          <div className="text-center py-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-xs flex items-center gap-2.5">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-850 rounded-2xl text-slate-500 text-xs">
            No active support tickets found in database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-semibold">User</th>
                  <th className="py-2.5 px-4 font-semibold">Date</th>
                  <th className="py-2.5 px-4 font-semibold">Subject</th>
                  <th className="py-2.5 px-4 font-semibold">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">
                      <div>{t.userName}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{t.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[10px] font-mono">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="opacity-60" />
                        {new Date(t.submittedDate).toLocaleDateString()} {new Date(t.submittedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-200">{t.subject}</td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-sm">
                      <p className="whitespace-pre-wrap leading-relaxed bg-slate-950/40 p-2.5 border border-slate-900 rounded-xl text-[11px] font-mono">
                        {t.message}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
