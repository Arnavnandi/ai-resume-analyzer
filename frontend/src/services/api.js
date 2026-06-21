import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// Resume endpoints
export const resumeAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getAll: () => api.get('/resume/all'),
  getById: (id) => api.get(`/resume/${id}`),
  delete: (id) => api.delete(`/resume/${id}`),
};

// Analysis & AI endpoints
export const analysisAPI = {
  analyze: (resumeId, targetRole) => api.post(`/analysis/analyze/${resumeId}?targetRole=${encodeURIComponent(targetRole)}`),
  matchJob: (resumeId, jobDescription) => api.post('/analysis/job-match', { resumeId, jobDescription }),
  getHistory: () => api.get('/analysis/history'),
  getJobMatches: () => api.get('/analysis/job-matches'),
  chat: (resumeId, question) => api.post('/analysis/chat', { resumeId, question }),
  generateInterviewPrep: (resumeId, targetRole) => api.post('/analysis/interview-prep', { resumeId, targetRole }),
  generateCoverLetter: (resumeId, jobDescription) => api.post('/analysis/cover-letter', { resumeId, jobDescription }),
};

// Support endpoints
export const supportAPI = {
  submitTicket: (subject, message) => api.post('/support/ticket', { subject, message }),
  getAllTickets: () => api.get('/support/all'),
};

export default api;
