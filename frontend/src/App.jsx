import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UploadResume from './pages/UploadResume';
import AnalysisDetails from './pages/AnalysisDetails';
import JobMatch from './pages/JobMatch';
import PrepAndDocs from './pages/PrepAndDocs';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Support from './pages/Support';

const AuthenticatedLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full transition-all">
          {children}
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Guarded Private Layouts */}
            <Route path="/" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Dashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />
            
            <Route path="/upload" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <UploadResume />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/analysis/:resumeId" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <AnalysisDetails />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/match" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <JobMatch />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/prep" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <PrepAndDocs />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Profile />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/support" element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Support />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AuthenticatedLayout>
                  <Admin />
                </AuthenticatedLayout>
              </ProtectedRoute>
            } />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
