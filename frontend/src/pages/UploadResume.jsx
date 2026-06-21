import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeAPI } from '../services/api';
import { UploadCloud, FileText, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const UploadResume = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (selectedFile) => {
    setError('');
    if (!selectedFile) return false;

    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Only PDF resumes are supported.');
      return false;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5MB limit.');
      return false;
    }

    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      const response = await resumeAPI.upload(file);
      setSuccess(true);
      
      // Deliberate small delay for user satisfaction before auto-redirecting to analysis trigger
      setTimeout(() => {
        navigate(`/analysis/${response.data.id}`);
      }, 1200);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to upload and extract text. Ensure PDF is not password-protected.');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/" className="p-2 border border-slate-800 rounded-xl hover:bg-slate-900/60 transition-colors text-slate-400 hover:text-white">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Upload Resume</h1>
          <p className="text-xs text-slate-400">Upload a single-page or multi-page resume in PDF format</p>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-3xl">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm flex items-center gap-2.5 mb-6">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-sm flex items-center gap-2.5 mb-6">
            <CheckCircle2 size={18} className="shrink-0 animate-bounce" />
            <span>Upload successful! Initiating AI text extraction and parser redirects...</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-6">
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[220px] transition-all cursor-pointer ${
              dragActive 
                ? 'border-primary-500 bg-primary-500/5' 
                : 'border-slate-800 hover:border-slate-700/80 bg-slate-950/20'
            }`}
            onClick={handleButtonClick}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".pdf"
              onChange={handleChange}
              disabled={loading || success}
            />
            
            <UploadCloud size={44} className="text-slate-500 mb-4 animate-pulse-subtle" />
            
            {file ? (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-200 flex items-center justify-center gap-1.5">
                  <FileText size={16} className="text-primary-400" />
                  {file.name}
                </p>
                <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-300">Drag & drop your file here, or <span className="text-primary-400 hover:underline">browse</span></p>
                <p className="text-xs text-slate-500 font-mono">Maximum file size: 5MB (PDF only)</p>
              </div>
            )}
          </div>

          {file && (
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setFile(null)}
                disabled={loading || success}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-900/60 text-slate-300 font-semibold rounded-xl text-sm transition-all active:scale-95 disabled:opacity-50"
              >
                Clear File
              </button>
              <button
                type="submit"
                disabled={loading || success}
                className="flex-2 w-full py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold shadow-lg shadow-primary-600/20 hover:scale-[1.01] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                ) : (
                  <span>Upload & Analyze</span>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UploadResume;
