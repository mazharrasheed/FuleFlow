
import React, { useState, useMemo } from 'react';
import { Tank, Nozzle, AppData, FuelType, FuelStation } from '../types';
import { Plus, Trash2, Fuel, Droplet, Layers, Edit2, X, AlertCircle, Lock } from 'lucide-react';
import { FUEL_TYPES } from '../constants';

interface InventoryProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Inventory: React.FC<InventoryProps> = ({ data, setData, currentStation }) => {
  const [showTankForm, setShowTankForm] = useState(false);
  const [showNozzleForm, setShowNozzleForm] = useState(false);
  const [editingTank, setEditingTank] = useState<Tank | null>(null);
  const [editingNozzle, setEditingNozzle] = useState<Nozzle | null>(null);

  const filteredTanks = useMemo(() => 
    (data.tanks || []).filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  const filteredNozzles = useMemo(() => 
    (data.nozzles || []).filter(n => filteredTanks.some(t => t.id === n.tankId)),
  [data.nozzles, filteredTanks]);

  const [newTank, setNewTank] = useState<Partial<Tank>>({
    name: '', fuelType: 'Petrol', capacity: 10000, salePrice: 0
  });

  const [newNozzle, setNewNozzle] = useState<Partial<Nozzle>>({
    name: '', tankId: ''
  });

  // Integrity checks
  const isFuelTypeDisabled = !!(editingTank && editingTank.currentVolume > 0);
  const isNozzleLinkDisabled = !!(editingNozzle && data.sales.some(s => s.nozzleId === editingNozzle.id));

  const handleAddTank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTank.name || !newTank.capacity || !currentStation) return;
    
    setData(prev => {
      if (editingTank) {
        return {
          ...prev,
          tanks: prev.tanks.map(t => t.id === editingTank.id ? { 
            ...t, 
            name: newTank.name!, 
            fuelType: isFuelTypeDisabled ? t.fuelType : ((newTank.fuelType as FuelType) || t.fuelType),
            capacity: Number(newTank.capacity),
            salePrice: Number(newTank.salePrice)
          } : t)
        };
      } else {
        const tank: Tank = {
          id: 't-' + Date.now().toString(),
          stationId: currentStation.id,
          name: newTank.name!,
          fuelType: (newTank.fuelType as FuelType) || 'Petrol',
          capacity: Number(newTank.capacity),
          currentVolume: 0,
          salePrice: Number(newTank.salePrice || 0),
          averageCost: 0,
        };
        return { ...prev, tanks: [...prev.tanks, tank] };
      }
    });

    setShowTankForm(false);
    setEditingTank(null);
    setNewTank({ name: '', fuelType: 'Petrol', capacity: 10000, salePrice: 0 });
  };

  const handleAddNozzle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNozzle.name || !newNozzle.tankId) return;

    setData(prev => {
      if (editingNozzle) {
        return {
          ...prev,
          nozzles: prev.nozzles.map(n => n.id === editingNozzle.id ? { 
            ...n, 
            name: newNozzle.name!,
            tankId: isNozzleLinkDisabled ? n.tankId : newNozzle.tankId!
          } : n)
        };
      } else {
        const nozzle: Nozzle = {
          id: 'n-' + Date.now().toString(),
          name: newNozzle.name!,
          tankId: newNozzle.tankId!,
        };
        return { ...prev, nozzles: [...prev.nozzles, nozzle] };
      }
    });

    setShowNozzleForm(false);
    setEditingNozzle(null);
    setNewNozzle({ name: '', tankId: '' });
  };

  const deleteTank = (id: string) => {
    if (!window.confirm('PERMANENT ACTION: Decommission this reservoir and all associated nozzles?')) return;
    
    setData(prev => ({
      ...prev,
      tanks: prev.tanks.filter(t => t.id !== id),
      nozzles: prev.nozzles.filter(n => n.tankId !== id)
    }));
  };

  const deleteNozzle = (id: string) => {
    if (!window.confirm('Remove this nozzle unit from service?')) return;
    
    setData(prev => ({
      ...prev,
      nozzles: prev.nozzles.filter(n => n.id !== id)
    }));
  };

  const startEditTank = (tank: Tank) => {
    setEditingTank(tank);
    setNewTank({
      name: tank.name,
      fuelType: tank.fuelType,
      capacity: tank.capacity,
      salePrice: tank.salePrice
    });
    setShowTankForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditNozzle = (nozzle: Nozzle) => {
    setEditingNozzle(nozzle);
    setNewNozzle(nozzle);
    setShowNozzleForm(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
      <div className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl md:text-2xl font-black flex items-center gap-3 text-slate-800">
            <Fuel className="text-indigo-600" /> Reservoirs
          </h2>
          <button onClick={() => { setShowTankForm(!showTankForm); setEditingTank(null); setNewTank({ name: '', fuelType: 'Petrol', capacity: 10000, salePrice: 0 }); }} className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg hover:bg-indigo-700 transition-colors">
            <Plus size={24} />
          </button>
        </div>

        {showTankForm && (
          <form onSubmit={handleAddTank} className="bg-white p-6 rounded-[2rem] border-2 border-indigo-400 shadow-xl space-y-6 animate-in slide-in-from-top duration-300">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-slate-800 text-lg">{editingTank ? 'Update Reservoir Profile' : 'Configure New Reservoir'}</h3>
              <button type="button" onClick={() => setShowTankForm(false)} className="bg-slate-100 p-2 rounded-full text-slate-500 hover:bg-slate-200"><X size={20} /></button>
            </div>
            
            {!editingTank && (
              <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-start gap-3">
                <AlertCircle className="text-amber-500 shrink-0" size={18} />
                <p className="text-[10px] font-bold text-amber-700 leading-tight uppercase tracking-wider">
                  New reservoirs initialize with 0L. Use the "Procurement" tab to add stock after setup.
                </p>
              </div>
            )}

            {isFuelTypeDisabled && (
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-start gap-3">
                <Lock className="text-indigo-500 shrink-0" size={18} />
                <p className="text-[10px] font-bold text-indigo-700 leading-tight uppercase tracking-wider">
                  Fuel grade locked: Tank contains stock. Zero out volume before changing fuel type.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Tank Label</label>
                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 theme-ring font-bold" value={newTank.name} onChange={e => setNewTank({...newTank, name: e.target.value})} placeholder="e.g. Tank A-1" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Fuel Grade</label>
                <select 
                  disabled={isFuelTypeDisabled}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold disabled:bg-slate-100 disabled:text-slate-400" 
                  value={newTank.fuelType} 
                  onChange={e => setNewTank({...newTank, fuelType: e.target.value as FuelType})}
                >
                  {FUEL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Max Capacity (L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newTank.capacity} onChange={e => setNewTank({...newTank, capacity: Number(e.target.value)})} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Default Sale Price (Rs/L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-indigo-600" value={newTank.salePrice} onChange={e => setNewTank({...newTank, salePrice: Number(e.target.value)})} />
              </div>
            </div>
            
            <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-100 uppercase tracking-widest hover:bg-indigo-700 transition-all">
              {editingTank ? 'Apply Changes' : 'Initialize Reservoir'}
            </button>
          </form>
        )}

        <div className="space-y-4">
          {filteredTanks.map(tank => (
              <div key={tank.id} className="bg-white p-5 rounded-[2rem] border-2 border-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm hover:border-slate-100 transition-all">
                <div className="flex items-center gap-4 w-full">
                   <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600">
                      <Layers size={24} />
                   </div>
                   <div className="flex-1">
                      <h4 className="font-black text-slate-800 text-lg">{tank.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tank.fuelType} • Rs.{tank.salePrice}/L</p>
                   </div>
                   <div className="text-right">
                    <p className={`text-lg font-black ${tank.currentVolume < tank.capacity * 0.1 ? 'text-red-500' : 'text-slate-900'}`}>
                      {tank.currentVolume.toLocaleString()} L
                    </p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Available Stock</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                  <button onClick={() => startEditTank(tank)} className="flex-1 sm:flex-none p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteTank(tank.id)} className="flex-1 sm:flex-none p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {filteredTanks.length === 0 && (
              <div className="py-12 text-center text-slate-300 font-bold italic">No reservoirs deployed at this station.</div>
            )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl md:text-2xl font-black flex items-center gap-3 text-slate-800">
            <Droplet className="text-blue-600" /> Active Nozzles
          </h2>
          <button onClick={() => { setShowNozzleForm(!showNozzleForm); setEditingNozzle(null); setNewNozzle({ name: '', tankId: '' }); }} className="bg-blue-600 text-white p-3 rounded-xl shadow-lg hover:bg-blue-700 transition-colors">
            <Plus size={24} />
          </button>
        </div>

        {showNozzleForm && (
          <form onSubmit={handleAddNozzle} className="bg-white p-6 rounded-[2rem] border-2 border-blue-400 shadow-xl space-y-6 animate-in slide-in-from-top duration-300">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-slate-800 text-lg">{editingNozzle ? 'Modify Nozzle' : 'Deploy New Nozzle'}</h3>
              <button type="button" onClick={() => setShowNozzleForm(false)} className="bg-slate-100 p-2 rounded-full text-slate-500 hover:bg-slate-200"><X size={20} /></button>
            </div>

            {isNozzleLinkDisabled && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
                <Lock className="text-blue-500 shrink-0" size={18} />
                <p className="text-[10px] font-bold text-blue-700 leading-tight uppercase tracking-wider">
                  Linked reservoir locked: Nozzle has associated sales history. Re-linking is prohibited to maintain ledger integrity.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Nozzle Identifier</label>
                <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newNozzle.name} onChange={e => setNewNozzle({...newNozzle, name: e.target.value})} placeholder="e.g. Nozzle 4" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1 mb-1">Linked Reservoir</label>
                <select 
                  required 
                  disabled={isNozzleLinkDisabled}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold disabled:bg-slate-100 disabled:text-slate-400" 
                  value={newNozzle.tankId} 
                  onChange={e => setNewNozzle({...newNozzle, tankId: e.target.value})}
                >
                  <option value="">Select Reservoir...</option>
                  {filteredTanks.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.fuelType})</option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-sm shadow-lg uppercase tracking-widest hover:bg-blue-700 transition-all">
              {editingNozzle ? 'Save Configuration' : 'Deploy Nozzle Unit'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredNozzles.map(nozzle => (
            <div key={nozzle.id} className="bg-white p-5 rounded-[1.5rem] border-2 border-slate-50 shadow-sm flex flex-col gap-4 hover:border-slate-100 transition-all">
              <div className="flex-1">
                <h4 className="font-black text-slate-800 truncate text-base">{nozzle.name}</h4>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Linked: {filteredTanks.find(t => t.id === nozzle.tankId)?.name || 'N/A'}</p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                 <button onClick={() => startEditNozzle(nozzle)} className="flex-1 p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all flex justify-center items-center">
                   <Edit2 size={16} />
                 </button>
                 <button onClick={() => deleteNozzle(nozzle.id)} className="flex-1 p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all flex justify-center items-center">
                   <Trash2 size={16} />
                 </button>
              </div>
            </div>
          ))}
          {filteredNozzles.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-300 font-bold italic">No active nozzles detected.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inventory;
