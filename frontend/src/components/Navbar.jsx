import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, User, Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md dark:border-slate-800/80 light:bg-white/80 light:border-slate-200/80">
      <div className="flex h-16 items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-tr from-primary-600 to-indigo-500 p-2 rounded-xl text-white shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform duration-200">
            <Cpu size={20} className="animate-pulse-subtle" />
          </div>
          <span className="font-extrabold text-xl bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent light:from-slate-900 light:to-slate-700">
            AI Resume Analyzer
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-800 hover:bg-slate-900/50 transition-colors text-slate-400 hover:text-slate-100 light:border-slate-200 light:hover:bg-slate-100 light:text-slate-600"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Info & Logout */}
          {user && (
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4 light:border-slate-200">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="text-sm font-semibold text-slate-200 light:text-slate-800">{user.name}</span>
                <span className="text-xs text-slate-400 font-mono capitalize">{user.role.toLowerCase()}</span>
              </div>
              <div className="h-9 w-9 bg-slate-800 text-primary-400 flex items-center justify-center rounded-xl font-bold border border-slate-700 light:bg-slate-100 light:border-slate-200 light:text-primary-600">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all ml-1"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
