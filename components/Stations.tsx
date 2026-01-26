
import React, { useState } from 'react';
import { AppData, FuelStation } from '../types';
import { Building2, Plus, MapPin, Hash, Trash2, Edit2, X, ShieldAlert, RotateCcw } from 'lucide-react';
import { INITIAL_DATA } from '../constants';

interface StationsProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const Stations: React.FC<StationsProps> = ({ data, setData }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingStation, setEditingStation] = useState<FuelStation | null>(null);
  const [form, setForm] = useState({ name: '', location: '', code: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.code) return;

    if (editingStation) {
      setData(prev => ({
        ...prev,
        stations: prev.stations.map(s => s.id === editingStation.id ? { ...s, ...form } : s)
      }));
      setEditingStation(null);
    } else {
      const newStation: FuelStation = {
        id: 's-' + Date.now().toString(),
        ...form
      };
      setData(prev => ({ ...prev, stations: [...prev.stations, newStation] }));
    }
    
    setShowForm(false);
    setForm({ name: '', location: '', code: '' });
  };

  const handleHardReset = () => {
    if (window.confirm("CRITICAL ACTION: This will delete ALL current data (sales, purchases, accounts, and stations) and reset to factory defaults. Proceed?")) {
      setData(INITIAL_DATA);
      localStorage.clear();
      window.location.reload();
    }
  };

  const startEdit = (station: FuelStation) => {
    setEditingStation(station);
    setForm(station);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteStation = (id: string) => {
    if (data.stations.length <= 1) {
      alert("At least one station must exist.");
      return;
    }
    if (confirm("Delete this station? Warning: This does not automatically delete linked tanks or sales records.")) {
      setData(prev => ({ ...prev, stations: prev.stations.filter(s => s.id !== id) }));
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
          <Building2 className="text-indigo-600" /> Station Network
        </h2>
        <button 
          onClick={() => { setShowForm(!showForm); setEditingStation(null); setForm({ name: '', location: '', code: '' }); }}
          className="bg-indigo-600 text-white p-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-lg hover:scale-105 transition"
        >
          <Plus size={20} /> <span className="hidden sm:inline">Register Station</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-6 md:p-10 rounded-[2.5rem] border-2 border-indigo-50 shadow-sm animate-in slide-in-from-top duration-300">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-slate-800">{editingStation ? 'Modify Station Node' : 'Register New Node'}</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400"><X size={24} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Station Name</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. North Ridge Station" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Unique Code</label>
              <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="e.g. NRS-09" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Location</label>
              <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Street, City..." />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-4">
             <button type="submit" className="w-full sm:w-auto px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl">
               {editingStation ? 'Update Station Node' : 'Activate Station'}
             </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {data.stations.map(station => (
          <div key={station.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-slate-50 rounded-2xl text-indigo-600">
                <Building2 size={28} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(station)} className="p-2 text-slate-300 hover:text-indigo-600 transition-colors">
                  <Edit2 size={20} />
                </button>
                <button onClick={() => deleteStation(station.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">{station.name}</h3>
            <div className="space-y-3">
               <p className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <Hash size={16} className="text-indigo-400" /> {station.code}
               </p>
               <p className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <MapPin size={16} className="text-indigo-400" /> {station.location || 'Not Specified'}
               </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-red-50 p-8 md:p-12 rounded-[3rem] border-2 border-dashed border-red-200">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-start gap-4">
             <div className="p-4 bg-red-600 text-white rounded-2xl shadow-lg">
                <ShieldAlert size={32} />
             </div>
             <div>
                <h3 className="text-xl font-black text-red-900">System Maintenance</h3>
                <p className="text-sm text-red-700 font-medium mt-1">Reset database if you are experiencing stock calculation inconsistencies due to old records.</p>
             </div>
          </div>
          <button 
            onClick={handleHardReset}
            className="w-full md:w-auto px-8 py-5 bg-red-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-red-700 transition-all flex items-center justify-center gap-3"
          >
            <RotateCcw size={18} /> Hard Reset All Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default Stations;
