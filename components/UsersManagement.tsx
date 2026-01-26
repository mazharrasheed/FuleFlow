
import React, { useState, useMemo } from 'react';
import { AppData, User, UserRole, FuelStation } from '../types';
// Fixed: Added Trash2 to the list of imported icons from lucide-react
import { UserPlus, Shield, UserCheck, UserX, Search, Mail, Key, Info, Edit2, X, Trash2 } from 'lucide-react';

interface UsersManagementProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const UsersManagement: React.FC<UsersManagementProps> = ({ data, setData, currentStation }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<Partial<User>>({
    username: '', fullName: '', email: '', password: '', role: 'operator', stationId: ''
  });

  const filteredUsers = useMemo(() => {
    return data.users.filter(u => 
      u.role === 'admin' || u.stationId === currentStation?.id
    );
  }, [data.users, currentStation]);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.fullName || !currentStation) return;

    if (editingUser) {
      setData(prev => ({
        ...prev,
        users: prev.users.map(u => u.id === editingUser.id ? { ...u, ...form } as User : u)
      }));
      setEditingUser(null);
    } else {
      const newUser: User = {
        id: 'u-' + Date.now().toString(),
        username: form.username!,
        password: form.password || '1234',
        fullName: form.fullName!,
        email: form.email || '',
        role: form.role as UserRole,
        active: true,
        createdAt: new Date().toISOString(),
        stationId: form.role === 'operator' ? currentStation.id : undefined
      };
      setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
    }
    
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

  const startEdit = (user: User) => {
    setEditingUser(user);
    setForm(user);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteUser = (id: string) => {
    if (id === 'u-admin') return alert("Protected system account.");
    if (confirm('Permanently remove this user access?')) {
      setData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== id) }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-2">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 flex items-center gap-3">
            <Shield className="text-indigo-600" /> Personnel Control
          </h2>
        </div>
        <button 
          onClick={() => { setShowForm(!showForm); setEditingUser(null); setForm({ username: '', fullName: '', email: '', password: '', role: 'operator' }); }}
          className="bg-slate-900 text-white p-3 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-indigo-600 transition-all shadow-lg"
        >
          <UserPlus size={20} /> <span className="hidden sm:inline">Provision Access</span>
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 md:p-10 rounded-[3rem] border-2 border-indigo-50 shadow-sm animate-in zoom-in duration-300">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-black text-slate-800">{editingUser ? 'Update Profile' : 'New Access Provision'}</h3>
             <button onClick={() => setShowForm(false)} className="text-slate-400"><X size={24} /></button>
          </div>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Full Name</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" 
                value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="e.g. John Doe" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Username</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" 
                value={form.username} onChange={e => setForm({...form, username: e.target.value})} placeholder="j.doe" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Authority</label>
              <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" 
                value={form.role} onChange={e => setForm({...form, role: e.target.value as UserRole})}>
                <option value="operator">Operator</option>
                <option value="admin">Global Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-1 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Digital Mail</label>
              <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" 
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@provider.com" />
            </div>
            <div className="flex items-end gap-4 sm:col-span-2">
              <button type="submit" className="flex-1 py-4 fuel-gradient text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg">Save Configuration</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {filteredUsers.map(u => (
          <div key={u.id} className={`bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 relative overflow-hidden transition-all ${!u.active ? 'opacity-60' : 'hover:shadow-2xl'}`}>
            <div className="flex justify-between items-start mb-6">
               <div className={`p-4 rounded-2xl ${u.role === 'admin' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <UserPlus size={24} />
               </div>
               <div className="flex gap-1">
                  <button onClick={() => startEdit(u)} className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"><Edit2 size={18} /></button>
                  <button onClick={() => toggleStatus(u.id)} className={`p-2 transition-colors ${u.active ? 'text-emerald-400 hover:text-red-400' : 'text-red-400 hover:text-emerald-400'}`}>
                    {u.active ? <UserCheck size={18} /> : <UserX size={18} />}
                  </button>
                  <button onClick={() => deleteUser(u.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
               </div>
            </div>
            <h3 className="text-xl font-black text-slate-800 truncate">{u.fullName}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">@{u.username} • {u.role}</p>
            
            <div className="space-y-3 pt-6 border-t border-slate-50">
               <div className="flex items-center gap-3 text-xs md:text-sm text-slate-500 font-medium truncate">
                  <Mail size={14} className="text-indigo-400 shrink-0" /> {u.email || 'No Email'}
               </div>
               <div className="flex items-center gap-3 text-xs md:text-sm text-slate-500 font-medium truncate">
                  <Key size={14} className="text-indigo-400 shrink-0" /> {u.role === 'admin' ? 'Universal Access' : `Station: ${currentStation?.code}`}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsersManagement;
