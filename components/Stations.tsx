
import React, { useState } from 'react';
import { AppData, FuelStation } from '../types';
import { Building2, Plus, MapPin, Hash, Trash2 } from 'lucide-react';

interface StationsProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const Stations: React.FC<StationsProps> = ({ data, setData }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', location: '', code: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.code) return;
    const newStation: FuelStation = {
      id: 's-' + Date.now().toString(),
      ...form
    };
    setData(prev => ({ ...prev, stations: [...prev.stations, newStation] }));
    setShowForm(false);
    setForm({ name: '', location: '', code: '' });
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
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
          <Building2 className="text-indigo-600" /> Station Network
        </h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2 shadow-lg shadow-indigo-100 hover:scale-105 transition"
        >
          <Plus size={18} /> Register New Station
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-50 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-top duration-300">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Station Name</label>
            <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. North Ridge Station" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Unique Code</label>
            <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="e.g. NRS-09" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Location</label>
            <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Street, City..." />
          </div>
          <div className="md:col-span-3 flex justify-end gap-4 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 text-slate-400 font-black text-sm uppercase">Discard</button>
            <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-100">Activate Station</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.stations.map(station => (
          <div key={station.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Building2 size={28} />
              </div>
              <button onClick={() => deleteStation(station.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                <Trash2 size={20} />
              </button>
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">{station.name}</h3>
            <div className="space-y-3">
               <p className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <Hash size={16} className="text-indigo-400" /> {station.code}
               </p>
               <p className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                  <MapPin size={16} className="text-indigo-400" /> {station.location || 'N/A'}
               </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-50 flex justify-between items-center">
              <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Active</span>
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
                    N{i}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Stations;
