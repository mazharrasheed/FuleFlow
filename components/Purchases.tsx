
import React, { useState, useMemo } from 'react';
import { AppData, Purchase, Transaction, FuelStation } from '../types';
import { Truck, Package, Database, Plus, Info, AlertTriangle, CheckCircle2, Trash2, Edit2, X } from 'lucide-react';

interface PurchasesProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Purchases: React.FC<PurchasesProps> = ({ data, setData, currentStation }) => {
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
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
      setError("Verify all fields before processing inflow.");
      return;
    }

    setData(prev => {
      let updatedTanks = [...prev.tanks];
      let updatedAccounts = [...prev.accounts];
      let updatedPurchases = [...prev.purchases];
      let updatedLedger = [...prev.ledger];

      const targetTank = prev.tanks.find(t => t.id === (editingPurchase?.tankId || form.tankId));

      if (editingPurchase) {
        // Reverse previous impact for clean edit
        updatedTanks = updatedTanks.map(t => 
          t.id === editingPurchase.tankId ? { ...t, currentVolume: Math.max(0, t.currentVolume - editingPurchase.quantity) } : t
        );
        updatedAccounts = updatedAccounts.map(a => 
          a.id === editingPurchase.supplierId ? { ...a, balance: a.balance + (editingPurchase.quantity * editingPurchase.purchasePrice) } : a
        );
        updatedLedger = updatedLedger.filter(l => l.id !== 'lp-' + editingPurchase.id);
        updatedPurchases = updatedPurchases.filter(p => p.id !== editingPurchase.id);
      }

      const purchaseId = editingPurchase ? editingPurchase.id : Date.now().toString();
      const purchaseDate = editingPurchase ? editingPurchase.date : new Date().toISOString();

      const newPurchase: Purchase = {
        id: purchaseId,
        date: purchaseDate,
        stationId: currentStation.id,
        tankId: form.tankId,
        supplierId: form.supplierId,
        quantity: form.quantity,
        purchasePrice: form.purchasePrice,
        salePrice: form.salePrice,
      };

      const totalCost = form.quantity * form.purchasePrice;

      // Calculate new weighted average cost
      updatedTanks = updatedTanks.map(t => {
        if (t.id === form.tankId) {
          const currentStockValue = t.currentVolume * (t.averageCost || form.purchasePrice);
          const newStockValue = form.quantity * form.purchasePrice;
          const newTotalVolume = t.currentVolume + form.quantity;
          const newAvgCost = newTotalVolume > 0 ? (currentStockValue + newStockValue) / newTotalVolume : form.purchasePrice;
          
          return { 
            ...t, 
            currentVolume: newTotalVolume, 
            salePrice: form.salePrice,
            averageCost: Number(newAvgCost.toFixed(2))
          };
        }
        return t;
      });

      const newLedgerEntry: Transaction = {
        id: 'lp-' + newPurchase.id,
        date: newPurchase.date,
        accountId: newPurchase.supplierId,
        amount: totalCost,
        type: 'Credit',
        description: `Purchase: ${newPurchase.quantity}L Stock Replenishment`,
        source: 'System'
      };

      updatedAccounts = updatedAccounts.map(a => 
        a.id === form.supplierId ? { ...a, balance: a.balance - totalCost } : a
      );

      return {
        ...prev,
        tanks: updatedTanks,
        purchases: [newPurchase, ...updatedPurchases],
        accounts: updatedAccounts,
        ledger: [newLedgerEntry, ...updatedLedger],
      };
    });

    setSuccess(editingPurchase ? 'Procurement Corrected' : 'Inventory Replenished');
    setForm({ tankId: '', supplierId: '', quantity: 0, purchasePrice: 0, salePrice: 0 });
    setEditingPurchase(null);
    setTimeout(() => setSuccess(null), 4000);
  };

  const deletePurchase = (id: string) => {
    const purchase = data.purchases.find(p => p.id === id);
    if (!purchase) return;

    if (window.confirm('PERMANENT ACTION: Reverse this stock procurement? Tank volume and supplier liability will be reset.')) {
      setData(prev => ({
        ...prev,
        purchases: prev.purchases.filter(p => p.id !== id),
        tanks: prev.tanks.map(t => t.id === purchase.tankId ? { ...t, currentVolume: Math.max(0, t.currentVolume - purchase.quantity) } : t),
        accounts: prev.accounts.map(a => a.id === purchase.supplierId ? { ...a, balance: a.balance + (purchase.quantity * purchase.purchasePrice) } : a),
        ledger: prev.ledger.filter(l => l.id !== 'lp-' + id)
      }));
    }
  };

  const startEdit = (p: Purchase) => {
    setEditingPurchase(p);
    setForm({
      tankId: p.tankId,
      supplierId: p.supplierId,
      quantity: p.quantity,
      purchasePrice: p.purchasePrice,
      salePrice: p.salePrice
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stationPurchases = useMemo(() => 
    data.purchases.filter(p => p.stationId === currentStation?.id),
  [data.purchases, currentStation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className={`bg-white p-8 rounded-[2.5rem] shadow-2xl border-2 transition-all ${editingPurchase ? 'border-amber-400' : 'border-blue-100'}`}>
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl md:text-2xl font-black flex items-center gap-3 text-slate-800">
              {editingPurchase ? <Edit2 className="text-amber-500" /> : <Truck className="text-blue-600" />} 
              {editingPurchase ? 'Correct Purchase' : 'Stock Inward'}
            </h2>
            {editingPurchase && (
              <button onClick={() => { setEditingPurchase(null); setForm({ tankId: '', supplierId: '', quantity: 0, purchasePrice: 0, salePrice: 0 }); }} className="p-3 bg-red-50 text-red-600 rounded-xl font-black text-xs uppercase">
                Cancel
              </button>
            )}
          </div>
          <form onSubmit={handlePurchase} className="space-y-4">
             {error && (
               <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start gap-3">
                 <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
                 <p className="text-xs font-bold text-red-600 leading-tight">{error}</p>
               </div>
             )}
             <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Target Reservoir</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.tankId} onChange={e => setForm({...form, tankId: e.target.value})}>
                <option value="">Select Tank...</option>
                {stationTanks.map(t => <option key={t.id} value={t.id}>{t.name} • {t.fuelType}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Fuel Supplier</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.supplierId} onChange={e => setForm({...form, supplierId: e.target.value})}>
                <option value="">Select Supplier...</option>
                {data.accounts.filter(a => a.type === 'Supplier').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Qty (L)</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.quantity} onChange={e => setForm({...form, quantity: Number(e.target.value)})} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Cost / L</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: Number(e.target.value)})} />
              </div>
            </div>
            <div className="pt-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">New Sale Price / L</label>
                <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-indigo-600" value={form.salePrice} onChange={e => setForm({...form, salePrice: Number(e.target.value)})} />
            </div>
            <button className={`w-full py-5 text-white rounded-2xl font-black text-lg shadow-lg uppercase tracking-widest ${editingPurchase ? 'bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
              {editingPurchase ? 'Correct Entry' : 'Log Procured Stock'}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto shadow-sm no-scrollbar">
            <table className="w-full text-left min-w-[500px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-6 py-5">Date / Tank</th>
                  <th className="px-6 py-5 text-right">Inflow Qty</th>
                  <th className="px-6 py-5 text-center">Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stationPurchases.slice(0, 20).map(p => {
                  const t = data.tanks.find(tank => tank.id === p.tankId);
                  const isSelected = editingPurchase?.id === p.id;
                  return (
                    <tr key={p.id} className={`text-sm transition-colors ${isSelected ? 'bg-amber-50' : 'hover:bg-slate-50/50'}`}>
                      <td className="px-6 py-5">
                        <p className="text-slate-400 font-bold text-[10px] uppercase">{new Date(p.date).toLocaleDateString()}</p>
                        <p className="font-black text-slate-800">{t?.name}</p>
                      </td>
                      <td className="px-6 py-5 text-right font-black text-emerald-600">+{p.quantity.toLocaleString()} L</td>
                      <td className="px-6 py-5">
                         <div className="flex items-center justify-center gap-2">
                           <button onClick={() => startEdit(p)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
                             <Edit2 size={16} />
                           </button>
                           <button onClick={() => deletePurchase(p.id)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors">
                             <Trash2 size={16} />
                           </button>
                         </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
      </div>
    </div>
  );
};

export default Purchases;
