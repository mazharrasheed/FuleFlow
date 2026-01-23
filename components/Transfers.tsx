
import React, { useState, useMemo } from 'react';
import { AppData, Transfer, Tank, FuelStation } from '../types';
import { ArrowRightLeft, Database, AlertCircle, CheckCircle2, History, Trash2, Fuel, AlertTriangle } from 'lucide-react';

interface TransfersProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Transfers: React.FC<TransfersProps> = ({ data, setData, currentStation }) => {
  const [form, setForm] = useState({
    fromTankId: '',
    toTankId: '',
    quantity: 0
  });
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stationTanks = useMemo(() => 
    data.tanks.filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  // Fix: Defined stationTransfers to filter transfers relevant to the current station
  const stationTransfers = useMemo(() => {
    if (!currentStation) return [];
    return data.transfers.filter(tr => {
      const fromTank = data.tanks.find(t => t.id === tr.fromTankId);
      return fromTank && fromTank.stationId === currentStation.id;
    });
  }, [data.transfers, data.tanks, currentStation]);

  const sourceTank = stationTanks.find(t => t.id === form.fromTankId);
  const targetTank = stationTanks.find(t => t.id === form.toTankId);

  const availableDestinations = stationTanks.filter(t => 
    t.id !== form.fromTankId && (!sourceTank || t.fuelType === sourceTank.fuelType)
  );

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!form.fromTankId || !form.toTankId || form.quantity <= 0) {
      setError("Please complete all fields with a valid quantity.");
      return;
    }
    
    if (form.fromTankId === form.toTankId) {
      setError("Source and Destination reservoirs must be different.");
      return;
    }
    
    if (!sourceTank) {
      setError("Source reservoir not found.");
      return;
    }

    if (sourceTank.currentVolume < form.quantity) {
      setError(`Shortage: Only ${sourceTank.currentVolume.toLocaleString()}L available in ${sourceTank.name}.`);
      return;
    }
    
    if (!targetTank) {
      setError("Target reservoir not found.");
      return;
    }

    if (sourceTank.fuelType !== targetTank.fuelType) {
      setError(`Mismatch: Cannot mix ${sourceTank.fuelType} with ${targetTank.fuelType}.`);
      return;
    }

    const destinationRemainingCapacity = targetTank.capacity - targetTank.currentVolume;
    if (form.quantity > destinationRemainingCapacity) {
      setError(`Overflow Warning: ${targetTank.name} only has ${destinationRemainingCapacity.toLocaleString()}L of free space.`);
      return;
    }

    const transfer: Transfer = {
      id: 'tr-' + Date.now().toString(),
      date: new Date().toISOString(),
      fromTankId: form.fromTankId,
      toTankId: form.toTankId,
      quantity: form.quantity
    };

    setData(prev => {
      const updatedTanks = prev.tanks.map(t => {
        if (t.id === form.fromTankId) return { ...t, currentVolume: t.currentVolume - form.quantity };
        if (t.id === form.toTankId) return { ...t, currentVolume: t.currentVolume + form.quantity };
        return t;
      });

      return {
        ...prev,
        tanks: updatedTanks,
        transfers: [transfer, ...prev.transfers]
      };
    });

    setLastAction(`Transferred ${form.quantity}L ${sourceTank.fuelType}`);
    setForm({ fromTankId: '', toTankId: '', quantity: 0 });
    setTimeout(() => setLastAction(null), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      <div className="lg:col-span-1">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 sticky top-32">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800">
              <ArrowRightLeft className="text-indigo-600" /> Internal Move
            </h2>
            {lastAction && (
              <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold animate-pulse">
                <CheckCircle2 size={16} /> Recorded
              </div>
            )}
          </div>

          <form onSubmit={handleTransfer} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                <p className="text-xs font-bold text-red-600 leading-tight">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Source Reservoir</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold"
                value={form.fromTankId} onChange={e => { setForm({...form, fromTankId: e.target.value, toTankId: ''}); setError(null); }}>
                <option value="">Select Reservoir...</option>
                {stationTanks.map(t => (
                  <option key={t.id} value={t.id}>{t.name} • {t.fuelType} ({t.currentVolume.toLocaleString()}L)</option>
                ))}
              </select>
            </div>

            <div className="flex justify-center -my-3 relative z-10">
              <div className="bg-indigo-600 text-white p-3 rounded-full shadow-lg">
                <ArrowRightLeft size={20} className="rotate-90" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Destination Reservoir</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold disabled:opacity-50"
                disabled={!form.fromTankId}
                value={form.toTankId} onChange={e => { setForm({...form, toTankId: e.target.value}); setError(null); }}>
                <option value="">Select Destination...</option>
                {availableDestinations.map(t => (
                  <option key={t.id} value={t.id}>{t.name} • {t.fuelType} (Free: {(t.capacity - t.currentVolume).toLocaleString()}L)</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Volume (Liters)</label>
              <input required type="number" step="0.01" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-2xl text-slate-800"
                value={form.quantity} onChange={e => { setForm({...form, quantity: Number(e.target.value)}); setError(null); }} />
            </div>

            <button type="submit" className="w-full py-5 fuel-gradient text-white rounded-2xl font-black text-lg shadow-lg transition-all active:scale-95">
              Execute Movement
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-2xl font-black flex items-center gap-3 text-slate-800 px-2">
          <History className="text-slate-400" /> Internal Movement History
        </h2>
        
        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">From</th>
                <th className="px-8 py-5">To</th>
                <th className="px-8 py-5 text-right">Volume</th>
                <th className="px-8 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stationTransfers.map(tr => {
                const from = data.tanks.find(t => t.id === tr.fromTankId);
                const to = data.tanks.find(t => t.id === tr.toTankId);
                return (
                  <tr key={tr.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <p className="text-xs font-bold text-slate-800">{new Date(tr.date).toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-400">{new Date(tr.date).toLocaleTimeString()}</p>
                    </td>
                    <td className="px-8 py-5 font-black text-slate-700 text-sm">{from?.name || 'Unknown'}</td>
                    <td className="px-8 py-5 font-black text-slate-700 text-sm">{to?.name || 'Unknown'}</td>
                    <td className="px-8 py-5 text-right font-black text-indigo-600">
                      {tr.quantity.toLocaleString()} L
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button onClick={() => setData(prev => ({ ...prev, transfers: prev.transfers.filter(t => t.id !== tr.id) }))} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {stationTransfers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-300 font-bold italic">No local movements recorded for this station.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transfers;
