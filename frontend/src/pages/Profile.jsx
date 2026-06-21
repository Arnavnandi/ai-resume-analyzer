import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Calendar, Award } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Your Profile</h1>
        <p className="text-slate-400 mt-1">Manage your account information and authentication credentials</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        {/* Profile header banner */}
        <div className="h-28 bg-gradient-to-tr from-primary-600 to-indigo-500 relative">
          <div className="absolute -bottom-6 left-8 h-20 w-20 bg-slate-900 border-4 border-slate-950 flex items-center justify-center rounded-2xl font-black text-2xl text-primary-400 shadow-xl">
            {user?.name.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Profile fields details */}
        <div className="p-8 pt-10 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-xs text-slate-400 font-mono capitalize mt-0.5">{user?.role.toLowerCase()} Member</p>
          </div>

          <div className="divide-y divide-slate-800/60 space-y-4">
            <div className="flex items-center gap-3.5 py-3 first:pt-0">
              <Mail className="text-slate-500 shrink-0" size={18} />
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Email Address</span>
                <span className="text-sm text-slate-200">{user?.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 py-3">
              <Shield className="text-slate-500 shrink-0" size={18} />
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Security Level</span>
                <span className="text-sm text-slate-200 capitalize">{user?.role.toLowerCase()} Privileges</span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 py-3">
              <Award className="text-slate-500 shrink-0" size={18} />
              <div className="space-y-0.5">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Account Status</span>
                <span className="text-sm text-slate-200">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
