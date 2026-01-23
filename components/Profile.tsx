
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserCircle, Shield, Calendar, Clock, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="fuel-gradient rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-200">
        <div className="absolute top-0 right-0 p-20 opacity-10 pointer-events-none">
          <UserCircle size={240} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-4xl font-black">
            {user.fullName[0]}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-black tracking-tight">{user.fullName}</h1>
            <p className="text-indigo-100 text-lg font-medium opacity-80 mt-1">
              System {user.role.charAt(0).toUpperCase() + user.role.slice(1)} • @{user.username}
            </p>
            <div className="mt-6 inline-flex items-center gap-2 bg-emerald-500/20 px-4 py-2 rounded-full border border-emerald-500/30 text-emerald-300 text-xs font-black uppercase tracking-widest">
              <ShieldCheck size={14} /> Account Verified & Active
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
            <Shield size={20} className="text-indigo-600" /> Account Security
          </h2>
          <div className="space-y-4">
            <ProfileItem icon={<Calendar />} label="Joined Network" value={new Date(user.createdAt).toLocaleDateString()} />
            <ProfileItem icon={<Lock />} label="Auth Protocol" value="Encrypted (Local)" />
            <ProfileItem icon={<Clock />} label="Active Since" value="Current Session" />
          </div>
          <button className="w-full py-4 mt-4 bg-slate-50 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
            Change Security Passphrase <ArrowRight size={16} />
          </button>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
            <UserCircle size={20} className="text-indigo-600" /> Contact Specifications
          </h2>
          <div className="space-y-4">
            <div className="space-y-1">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Digital Mail</p>
               <p className="p-4 bg-slate-50 rounded-2xl font-bold text-slate-800">{user.email || 'Not configured'}</p>
            </div>
            <div className="space-y-1">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Mobile Interface</p>
               <p className="p-4 bg-slate-50 rounded-2xl font-bold text-slate-800">Linked to Account Profile</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfileItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
    <div className="flex items-center gap-3">
      <div className="text-indigo-400">{icon}</div>
      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <span className="font-bold text-slate-800">{value}</span>
  </div>
);

export default Profile;
