import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  UploadCloud, 
  Target, 
  Sparkles, 
  User, 
  Shield,
  HelpCircle
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Upload Resume', path: '/upload', icon: UploadCloud },
    { name: 'Job Description Match', path: '/match', icon: Target },
    { name: 'Interview Prep & Docs', path: '/prep', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Help & Support', path: '/support', icon: HelpCircle },
  ];

  // Expose Admin Panel link if role is ADMIN
  if (user?.role === 'ADMIN') {
    navItems.push({ name: 'Admin Control', path: '/admin', icon: Shield });
  }

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-slate-950 px-4 py-6 hidden md:block dark:border-slate-800/80 light:bg-slate-900 light:text-slate-100">
      <nav className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 light:text-slate-300 light:hover:bg-slate-800/40'
                }`
              }
            >
              <Icon size={18} className="transition-transform group-hover:scale-105" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
      
      <div className="mt-8 pt-6 border-t border-slate-800/60 light:border-slate-800">
        <div className="glass-panel p-4 rounded-2xl text-center light:bg-slate-800 light:border-slate-700">
          <h4 className="text-xs font-semibold text-primary-400 mb-1 font-mono uppercase tracking-wider">AI Powered</h4>
          <p className="text-xs text-slate-400 light:text-slate-300">Generate resumes, roadmaps, and custom preps using Generative AI.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
