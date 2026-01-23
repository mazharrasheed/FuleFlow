
import React, { useState, useMemo } from 'react';
import { Tank, Nozzle, AppData, FuelType, FuelStation } from '../types';
import { Plus, Trash2, Fuel, Droplet, Layers, Info } from 'lucide-react';
import { FUEL_TYPES } from '../constants';

interface InventoryProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Inventory: React.FC<InventoryProps> = ({ data, setData, currentStation }) => {
  const [showTankForm, setShowTankForm] = useState(false);
  const [showNozzleForm, setShowNozzleForm] = useState(false);

  const filteredTanks = useMemo(() => 
    data.tanks.filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  const filteredNozzles = useMemo(() => 
    data.nozzles.filter(n => filteredTanks.some(t => t.id === n.tankId)),
  [data.nozzles, filteredTanks]);

  const [newTank, setNewTank] = useState<Partial<Tank>>({
    name: '', fuelType: 'Petrol', capacity: 10000, currentVolume: 0, salePrice: 0
  });

  const [newNozzle, setNewNozzle] = useState<Partial<Nozzle>>({
    name: '', tankId: ''
  });

  const handleAddTank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTank.name || !newTank.capacity || !currentStation) return;
    const tank: Tank = {
      id: 't-' + Date.now().toString(),
      stationId: currentStation.id,
      name: newTank.name,
      fuelType: newTank.fuelType as FuelType,
      capacity: Number(newTank.capacity),
      currentVolume: Number(newTank.currentVolume || 0),
      salePrice: Number(newTank.salePrice || 0),
    };
    setData(prev => ({ ...prev, tanks: [...prev.tanks, tank] }));
    setShowTankForm(false);
  };

  const handleAddNozzle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNozzle.name || !newNozzle.tankId) return;
    const nozzle: Nozzle = {
      id: 'n-' + Date.now().toString(),
      name: newNozzle.name,
      tankId: newNozzle.tankId,
    };
    setData(prev => ({ ...prev, nozzles: [...prev.nozzles, nozzle] }));
    setShowNozzleForm(false);
  };

  const deleteTank = (id: string) => {
    if (confirm('Permanently decommission this tank and linked nozzles?')) {
      setData(prev => ({
        ...prev,
        tanks: prev.tanks.filter(t => t.id !== id),
        nozzles: prev.nozzles.filter(n => n.tankId !== id)
      }));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800">
            <Fuel className="text-indigo-600" /> Station Reservoirs
          </h2>
          <button onClick={() => setShowTankForm(!showTankForm)} className="bg-indigo-600 text-white p-2.5 rounded-xl hover:scale-105 transition shadow-lg shadow-indigo-100">
            <Plus size={20} />
          </button>
        </div>

        {showTankForm && (
          <form onSubmit={handleAddTank} className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-50 shadow-sm space-y-6 animate-in slide-in-from-top duration-300">
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 mb-4">
               <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
                 <Info size={12} /> Auto-Provisioning to: {currentStation?.name}
               </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Tank Label</label>
                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={newTank.name} onChange={e => setNewTank({...newTank, name: e.target.value})} placeholder="e.g. Tank A-1" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Fuel Grade</label>
                <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={newTank.fuelType} onChange={e => setNewTank({...newTank, fuelType: e.target.value as FuelType})}>
                  {FUEL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Capacity (L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newTank.capacity} onChange={e => setNewTank({...newTank, capacity: Number(e.target.value)})} />
              </div>
            </div>
            <div className="flex gap-4">
               <button type="button" onClick={() => setShowTankForm(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest">Discard</button>
               <button type="submit" className="flex-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-100">Deploy Reservoir</button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {filteredTanks.map(tank => (
              <div key={tank.id} className="bg-white p-6 rounded-3xl border border-slate-100 flex justify-between items-center group hover:border-indigo-200 transition-all shadow-sm">
                <div className="flex items-center gap-5">
                   <div className={`p-3 rounded-2xl transition-colors ${
                     tank.fuelType === 'Petrol' ? 'bg-orange-50 text-orange-500' :
                     tank.fuelType === 'Diesel' ? 'bg-emerald-50 text-emerald-500' :
                     'bg-purple-50 text-purple-600'
                   }`}>
                      <Layers size={20} />
                   </div>
                   <div>
                      <h4 className="font-black text-slate-800">{tank.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tank.fuelType}</p>
                   </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-lg font-black text-slate-900">{tank.currentVolume.toLocaleString()} L</p>
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${
                          tank.fuelType === 'Petrol' ? 'bg-orange-500' :
                          tank.fuelType === 'Diesel' ? 'bg-emerald-500' :
                          'bg-purple-600'
                        }`} 
                        style={{ width: `${Math.min(100, (tank.currentVolume / tank.capacity) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <button onClick={() => deleteTank(tank.id)} className="text-slate-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
            {filteredTanks.length === 0 && (
               <div className="p-10 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <p className="text-slate-400 font-bold italic">No tanks deployed at this location.</p>
               </div>
            )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800">
            <Droplet className="text-blue-600" /> Active Nozzles
          </h2>
          <button onClick={() => setShowNozzleForm(!showNozzleForm)} className="bg-blue-600 text-white p-2.5 rounded-xl hover:scale-105 transition shadow-lg shadow-blue-100">
            <Plus size={20} />
          </button>
        </div>

        {showNozzleForm && (
          <form onSubmit={handleAddNozzle} className="bg-white p-8 rounded-[2.5rem] border-2 border-blue-50 shadow-sm space-y-6 animate-in slide-in-from-top duration-300">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Module ID</label>
                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newNozzle.name} onChange={e => setNewNozzle({...newNozzle, name: e.target.value})} placeholder="e.g. Unit 4-Beta" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Primary Feed Reservoir</label>
                <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" value={newNozzle.tankId} onChange={e => setNewNozzle({...newNozzle, tankId: e.target.value})}>
                  <option value="">Select Reservoir...</option>
                  {filteredTanks.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.fuelType})</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-4 pt-2">
               <button type="button" onClick={() => setShowNozzleForm(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest">Discard</button>
               <button type="submit" className="flex-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-blue-100">Mount Nozzle</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNozzles.map(nozzle => {
            const tank = data.tanks.find(t => t.id === nozzle.tankId);
            return (
              <div key={nozzle.id} className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-blue-200 transition-all flex items-center justify-between shadow-sm">
                <div>
                  <h4 className="font-black text-slate-800">{nozzle.name}</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Feed: {tank?.name || 'ERR'}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                  tank?.fuelType === 'Petrol' ? 'bg-orange-50 text-orange-600' : 
                  tank?.fuelType === 'Diesel' ? 'bg-emerald-50 text-emerald-600' : 'bg-purple-50 text-purple-600'
                }`}>
                   {tank?.fuelType}
                </div>
              </div>
            );
          })}
          {filteredNozzles.length === 0 && (
             <div className="col-span-full p-10 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                <p className="text-slate-400 font-bold italic">No nozzles configured.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inventory;
