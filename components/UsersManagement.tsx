
import React, { useState, useMemo } from 'react';
import { AppData, User, UserRole, FuelStation } from '../types';
import { UserPlus, Shield, UserCheck, UserX, Search, Mail, Key, Info } from 'lucide-react';

interface UsersManagementProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const UsersManagement: React.FC<UsersManagementProps> = ({ data, setData, currentStation }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<User>>({
    username: '', fullName: '', email: '', password: '', role: 'operator'
  });

  const filteredUsers = useMemo(() => {
    // Admins see everyone, operators/station-view filters by stationId
    return data.users.filter(u => 
      u.role === 'admin' || u.stationId === currentStation?.id
    );
  }, [data.users, currentStation]);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.fullName || !currentStation) return;

    const newUser: User = {
      id: 'u-' + Date.now().toString(),
      username: form.username!,
      password: form.password!,
      fullName: form.fullName!,
      email: form.email || '',
      role: form.role as UserRole,
      active: true,
      createdAt: new Date().toISOString(),
      stationId: form.role === 'operator' ? currentStation.id : undefined // Only lock operators to station
    };

    setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
    setShowForm(false);
    setForm({ username: '', fullName: '', email: '', password: '', role: 'operator' });
  };

  const toggleStatus = (id: string) => {
    if (id === 'u-admin') return alert("Main admin account cannot be deactivated.");
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === id ? { ...u, active: !u.active } : u)
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
            <Shield className="text-indigo-600" /> Control: {currentStation?.name}
          </h2>
          <p className="text-slate-400 text-sm font-medium">Monitoring personnel for this terminal node</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-600 transition-all shadow-lg"
        >
          <UserPlus size={18} /> Provision Account
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-10 rounded-[3rem] border-2 border-indigo-50 shadow-sm animate-in zoom-in duration-300">
           <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 mb-8 flex items-center gap-3">
              <Info className="text-indigo-600" size={20} />
              <p className="text-xs font-black text-indigo-700 uppercase tracking-widest">
                Account will be locked to station: {currentStation?.name}
              </p>
           </div>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Full Identity Name</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" 
                value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="e.g. John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Operator Username</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" 
                value={form.username} onChange={e => setForm({...form, username: e.target.value})} placeholder="j.doe" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Access Passphrase</label>
              <input required type="password" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" 
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Authority Level</label>
              <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" 
                value={form.role} onChange={e => setForm({...form, role: e.target.value as UserRole})}>
                <option value="operator">Station Operator</option>
                <option value="admin">Global Administrator</option>
              </select>
            </div>
            <div className="flex items-end gap-4 md:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-4 text-slate-400 font-black text-xs uppercase tracking-widest">Cancel</button>
              <button type="submit" className="flex-1 py-4 fuel-gradient text-white rounded-2xl font-black shadow-lg">Activate Account</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map(u => (
          <div key={u.id} className={`bg-white p-8 rounded-[2.5rem] border border-slate-100 relative overflow-hidden transition-all ${!u.active ? 'opacity-60 grayscale' : 'hover:shadow-2xl hover:border-indigo-100'}`}>
            <div className="flex justify-between items-start mb-6">
               <div className={`p-4 rounded-2xl ${u.role === 'admin' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-100 text-slate-500'}`}>
                  <UserPlus size={24} />
               </div>
               <button onClick={() => toggleStatus(u.id)} className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${u.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {u.active ? 'Authorized' : 'Suspended'}
               </button>
            </div>
            <h3 className="text-xl font-black text-slate-800">{u.fullName}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">@{u.username} • {u.role}</p>
            
            <div className="space-y-3 pt-6 border-t border-slate-50">
               <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                  <Mail size={14} className="text-indigo-400" /> {u.email || 'No email registered'}
               </div>
               <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                  <Key size={14} className="text-indigo-400" /> {u.role === 'admin' ? 'Global Access' : `Locked: ${currentStation?.code}`}
               </div>
            </div>
          </div>
        ))}
        {filteredUsers.length === 0 && (
           <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border border-slate-100">
             <UserX className="mx-auto text-slate-100 mb-4" size={64} />
             <p className="text-xl font-black text-slate-300">No personnel provisioned for this node.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default UsersManagement;
