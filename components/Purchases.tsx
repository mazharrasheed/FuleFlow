
import React, { useState, useMemo } from 'react';
import { AppData, Purchase, Transaction, FuelStation } from '../types';
import { Truck, Package, Database, Plus, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface PurchasesProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Purchases: React.FC<PurchasesProps> = ({ data, setData, currentStation }) => {
  const [form, setForm] = useState({
    tankId: '',
    supplierId: '',
    quantity: 0,
    purchasePrice: 0,
    salePrice: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const stationTanks = useMemo(() => 
    data.tanks.filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.tankId || !form.supplierId || form.quantity <= 0 || !currentStation) {
      setError("Please ensure all fields are correctly populated.");
      return;
    }

    const targetTank = data.tanks.find(t => t.id === form.tankId);
    if (!targetTank) {
      setError("Selected reservoir not found.");
      return;
    }

    const remainingCapacity = targetTank.capacity - targetTank.currentVolume;
    if (form.quantity > remainingCapacity) {
      setError(`Overflow Error: Tank ${targetTank.name} has only ${remainingCapacity.toLocaleString()}L of capacity remaining.`);
      return;
    }

    const totalCost = form.quantity * form.purchasePrice;
    const purchase: Purchase = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      stationId: currentStation.id,
      tankId: form.tankId,
      supplierId: form.supplierId,
      quantity: form.quantity,
      purchasePrice: form.purchasePrice,
      salePrice: form.salePrice,
    };

    setData(prev => {
      const updatedTanks = prev.tanks.map(t => 
        t.id === form.tankId ? { ...t, currentVolume: t.currentVolume + form.quantity, salePrice: form.salePrice } : t
      );

      const newLedgerEntry: Transaction = {
        id: Date.now().toString() + '-p',
        date: purchase.date,
        accountId: purchase.supplierId,
        amount: totalCost,
        type: 'Credit',
        description: `Purchase: ${purchase.quantity}L Fuel Stock for ${currentStation.name}`,
        source: 'System'
      };

      const updatedAccounts = prev.accounts.map(a => 
        a.id === form.supplierId ? { ...a, balance: a.balance - totalCost } : a
      );

      return {
        ...prev,
        tanks: updatedTanks,
        purchases: [purchase, ...prev.purchases],
        accounts: updatedAccounts,
        ledger: [newLedgerEntry, ...prev.ledger],
      };
    });

    setSuccess('Stock Replenished Successfully!');
    setForm({ tankId: '', supplierId: '', quantity: 0, purchasePrice: 0, salePrice: 0 });
    setTimeout(() => setSuccess(null), 3000);
  };

  const stationPurchases = useMemo(() => 
    data.purchases.filter(p => p.stationId === currentStation?.id),
  [data.purchases, currentStation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
          <h2 className="text-xl font-black flex items-center gap-3 mb-8 text-slate-800">
            <Truck className="text-blue-600" /> Stock Inward
          </h2>
          <form onSubmit={handlePurchase} className="space-y-4">
             {error && (
               <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                 <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                 <p className="text-xs font-bold text-red-600 leading-tight">{error}</p>
               </div>
             )}
             {success && (
               <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                 <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                 <p className="text-xs font-bold text-emerald-600 leading-tight">{success}</p>
               </div>
             )}

             <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 mb-2">
               <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                 <Info size={12} /> Procuring for Node: {currentStation?.code}
               </p>
            </div>
             <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Target Tank</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.tankId} onChange={e => { setForm({...form, tankId: e.target.value}); setError(null); }}>
                <option value="">Select Local Tank...</option>
                {stationTanks.map(t => <option key={t.id} value={t.id}>{t.name} ({t.fuelType}) - Space: {(t.capacity - t.currentVolume).toLocaleString()}L</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Supplier</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.supplierId} onChange={e => { setForm({...form, supplierId: e.target.value}); setError(null); }}>
                <option value="">Select Supplier...</option>
                {data.accounts.filter(a => a.type === 'Supplier').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Qty (Liters)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.quantity} onChange={e => { setForm({...form, quantity: Number(e.target.value)}); setError(null); }} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">P. Price (Rs/L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.purchasePrice} onChange={e => { setForm({...form, purchasePrice: Number(e.target.value)}); setError(null); }} />
              </div>
            </div>
             <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Update Sale Price (Rs/L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-indigo-600" value={form.salePrice} onChange={e => { setForm({...form, salePrice: Number(e.target.value)}); setError(null); }} />
              </div>
            <button className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg shadow-lg shadow-blue-50 transition-all active:scale-95">Record Inflow</button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
         <h2 className="text-xl font-black flex items-center gap-3 text-slate-800 px-2">
            <Package className="text-slate-400" /> Station Procurements
          </h2>
          <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5">Tank</th>
                  <th className="px-8 py-5 text-right">Qty</th>
                  <th className="px-8 py-5 text-right">Cost (Rs)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stationPurchases.map(p => {
                  const t = data.tanks.find(tank => tank.id === p.tankId);
                  return (
                    <tr key={p.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-5 text-slate-400 font-bold">{new Date(p.date).toLocaleDateString()}</td>
                      <td className="px-8 py-5 font-black text-slate-800">{t?.name}</td>
                      <td className="px-8 py-5 text-right font-black text-emerald-600">+{p.quantity.toLocaleString()} L</td>
                      <td className="px-8 py-5 text-right font-black">Rs. {(p.quantity * p.purchasePrice).toLocaleString()}</td>
                    </tr>
                  )
                })}
                {stationPurchases.length === 0 && (
                   <tr>
                     <td colSpan={4} className="px-8 py-20 text-center text-slate-300 font-bold italic">No inward history found.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
      </div>
    </div>
  );
};

export default Purchases;
