import React, { useState } from 'react';
import { Mail, Phone, Clock, ExternalLink, Send, CheckCircle2, ShieldQuestion, AlertCircle } from 'lucide-react';
import { supportAPI } from '../services/api';

const Support = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setSuccess(false);
    setError('');

    try {
      await supportAPI.submitTicket(subject, message);
      setSuccess(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to submit support ticket. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
          <ShieldQuestion className="text-primary-500" size={28} />
          <span>Help & Support Center</span>
        </h1>
        <p className="text-slate-400 mt-1">Get in touch with the platform administrator or report system issues</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start">
        {/* Contact Info Card */}
        <div className="md:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <div>
            <h3 className="text-base font-bold text-white">Platform Owner Details</h3>
            <p className="text-xs text-slate-400 mt-0.5">Admin & technical support operations</p>
          </div>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-950/40 border border-slate-800 text-primary-400 flex items-center justify-center rounded-xl shrink-0">
                <Mail size={18} />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Support Email</span>
                <a href="mailto:arnavnandi@gmail.com" className="hover:text-primary-400 font-medium transition-colors">
                  arnavnandi@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-950/40 border border-slate-800 text-primary-400 flex items-center justify-center rounded-xl shrink-0">
                <Phone size={18} />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                <a href="tel:+918586808192" className="hover:text-primary-400 font-medium transition-colors">
                  +91 8586808192
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-950/40 border border-slate-800 text-primary-400 flex items-center justify-center rounded-xl shrink-0">
                <Clock size={18} />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Office Hours</span>
                <span className="font-medium text-slate-200">11:00 AM - 05:00 PM</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-950/40 border border-slate-800 text-primary-400 flex items-center justify-center rounded-xl shrink-0">
                <ExternalLink size={18} />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">LinkedIn Profile</span>
                <a 
                  href="https://www.linkedin.com/in/arnav-nandi-87b545204/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-primary-400 font-medium transition-colors"
                >
                  Arnav Nandi Profile
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Support Request Form */}
        <div className="md:col-span-3 glass-panel p-6 rounded-3xl">
          <h3 className="text-base font-bold text-white mb-4">Send a Support Ticket</h3>
          
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-2xl flex items-center gap-2.5 text-xs mb-5">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Message submitted successfully. Support team will email you shortly!</span>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-center gap-2.5 text-xs mb-5">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="E.g., Problem uploading PDF resume"
                disabled={sending}
                className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-primary-500 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase">Message Details</label>
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                placeholder="Describe your issue or feedback in detail..."
                disabled={sending}
                className="w-full px-3.5 py-2.5 bg-slate-950/40 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-primary-500 text-xs leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="py-3 px-6 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
            >
              {sending ? (
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
              ) : (
                <>
                  <span>Send Message</span>
                  <Send size={14} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Support;
