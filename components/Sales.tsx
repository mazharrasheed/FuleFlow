
import React, { useState, useMemo } from 'react';
import { AppData, Nozzle, Account, Sale, Transaction, FuelStation } from '../types';
import { ShoppingCart, User, Download, PlusCircle, CheckCircle2, Zap, AlertTriangle, Trash2, Edit2, X } from 'lucide-react';
import { storageService } from '../services/storageService';

interface SalesProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Sales: React.FC<SalesProps> = ({ data, setData, currentStation }) => {
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [saleForm, setSaleForm] = useState({
    nozzleId: '',
    customerId: (data.accounts || []).find(a => a.type === 'Customer')?.id || '',
    quantity: 0,
  });

  const [lastSuccess, setLastSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stationTanks = useMemo(() => 
    (data.tanks || []).filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  const stationNozzles = useMemo(() => 
    (data.nozzles || []).filter(n => stationTanks.some(t => t.id === n.tankId)),
  [data.nozzles, stationTanks]);

  const selectedNozzle = data.nozzles.find(n => n.id === saleForm.nozzleId);
  const selectedTank = selectedNozzle ? data.tanks.find(t => t.id === selectedNozzle.tankId) : null;
  const currentPrice = selectedTank?.salePrice || 0;
  const currentCost = selectedTank?.averageCost || 0;
  const total = (saleForm.quantity || 0) * currentPrice;

  const handleSale = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!saleForm.nozzleId || !saleForm.customerId || saleForm.quantity <= 0 || !currentStation) {
      setError("Selection incomplete. Verify nozzle and quantity.");
      return;
    }

    if (!selectedTank || ((selectedTank.currentVolume || 0) + (editingSale?.quantity || 0)) < saleForm.quantity) {
      setError(`Stock Issue: Only ${((selectedTank?.currentVolume || 0) + (editingSale?.quantity || 0)).toFixed(1)}L available.`);
      return;
    }

    setData(prev => {
      let updatedTanks = [...prev.tanks];
      let updatedAccounts = [...prev.accounts];
      let updatedSales = [...prev.sales];
      let updatedLedger = [...prev.ledger];

      if (editingSale) {
        const oldNozzle = prev.nozzles.find(n => n.id === editingSale.nozzleId);
        const oldTank = oldNozzle ? prev.tanks.find(t => t.id === oldNozzle.tankId) : null;
        
        updatedTanks = updatedTanks.map(t => 
          t.id === oldTank?.id ? { ...t, currentVolume: (t.currentVolume || 0) + (editingSale.quantity || 0) } : t
        );
        updatedAccounts = updatedAccounts.map(a => 
          a.id === editingSale.customerId ? { ...a, balance: (a.balance || 0) - (editingSale.total || 0) } : a
        );
        updatedLedger = updatedLedger.filter(l => l.id !== 'l-' + editingSale.id);
        updatedSales = updatedSales.filter(s => s.id !== editingSale.id);
      }

      const saleId = editingSale ? editingSale.id : Date.now().toString();
      const saleDate = editingSale ? editingSale.date : new Date().toISOString();

      const newSale: Sale = {
        id: saleId,
        date: saleDate,
        stationId: currentStation.id,
        nozzleId: saleForm.nozzleId,
        customerId: saleForm.customerId,
        quantity: saleForm.quantity,
        price: currentPrice,
        total: total,
        costAtSale: currentCost
      };

      updatedTanks = updatedTanks.map(t => 
        t.id === selectedTank.id ? { ...t, currentVolume: (t.currentVolume || 0) - saleForm.quantity } : t
      );
      
      const newLedgerEntry: Transaction = {
        id: 'l-' + newSale.id,
        date: newSale.date,
        accountId: newSale.customerId,
        amount: newSale.total,
        type: 'Debit',
        description: `Sale: ${newSale.quantity}L ${selectedTank.fuelType}`,
        source: 'System'
      };

      updatedAccounts = updatedAccounts.map(a => 
        a.id === newSale.customerId ? { ...a, balance: (a.balance || 0) + newSale.total } : a
      );

      return {
        ...prev,
        tanks: updatedTanks,
        sales: [newSale, ...updatedSales],
        accounts: updatedAccounts,
        ledger: [newLedgerEntry, ...updatedLedger],
      };
    });

    setLastSuccess(editingSale ? `Updated: ${saleForm.quantity}L` : `Processed: ${saleForm.quantity}L`);
    setSaleForm({ ...saleForm, quantity: 0 });
    setEditingSale(null);
    setTimeout(() => setLastSuccess(null), 4000);
  };

  const deleteSale = (id: string) => {
    if (!confirm('Reverse this transaction? Volume will be returned and accounts adjusted.')) return;

    setData(prev => {
      const saleToRemove = prev.sales.find(s => s.id === id);
      if (!saleToRemove) return prev;

      const nozzle = prev.nozzles.find(n => n.id === saleToRemove.nozzleId);
      const tank = nozzle ? prev.tanks.find(t => t.id === nozzle.tankId) : null;
      
      return {
        ...prev,
        sales: prev.sales.filter(s => s.id !== id),
        tanks: prev.tanks.map(t => t.id === tank?.id ? { ...t, currentVolume: (t.currentVolume || 0) + (saleToRemove.quantity || 0) } : t),
        accounts: prev.accounts.map(a => a.id === saleToRemove.customerId ? { ...a, balance: (a.balance || 0) - (saleToRemove.total || 0) } : a),
        ledger: prev.ledger.filter(l => l.id !== 'l-' + id)
      };
    });
  };

  const startEdit = (sale: Sale) => {
    setEditingSale(sale);
    setSaleForm({
      nozzleId: sale.nozzleId,
      customerId: sale.customerId,
      quantity: sale.quantity
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stationSales = useMemo(() => 
    (data.sales || []).filter(s => s.stationId === currentStation?.id),
  [data.sales, currentStation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10">
      <div className="lg:col-span-1">
        <div className={`bg-white p-6 md:p-8 rounded-[2rem] shadow-2xl border-2 transition-all ${editingSale ? 'border-amber-400' : 'border-indigo-100'} lg:sticky lg:top-32`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-black flex items-center gap-3 ${editingSale ? 'text-amber-600' : 'text-slate-800'}`}>
              {editingSale ? <Edit2 /> : <Zap className="text-indigo-600" />} 
              {editingSale ? 'Edit Record' : 'Sales Terminal'}
            </h2>
            {editingSale && (
              <button onClick={() => { setEditingSale(null); setSaleForm({...saleForm, quantity: 0}); }} className="p-2 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase">Cancel</button>
            )}
          </div>
          
          <form onSubmit={handleSale} className="space-y-4">
            {error && <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-[10px] font-bold text-red-700">{error}</div>}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Source Nozzle</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={saleForm.nozzleId} onChange={e => setSaleForm({...saleForm, nozzleId: e.target.value})}>
                <option value="">Select Nozzle...</option>
                {stationNozzles.map(n => {
                  const t = data.tanks.find(tank => tank.id === n.tankId);
                  return <option key={n.id} value={n.id}>{n.name} ({t?.fuelType})</option>;
                })}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Customer Account</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={saleForm.customerId} onChange={e => setSaleForm({...saleForm, customerId: e.target.value})}>
                {data.accounts.filter(a => a.type === 'Customer').map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Qty (L)</label>
                <input required type="number" step="0.01" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-xl" value={saleForm.quantity} onChange={e => setSaleForm({...saleForm, quantity: Number(e.target.value)})} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Price/L</label>
                <div className="p-4 bg-slate-100 rounded-2xl text-slate-600 font-black text-xl text-center">{currentPrice}</div>
              </div>
            </div>
            <div className={`p-4 rounded-2xl border ${editingSale ? 'bg-amber-50 border-amber-200' : 'bg-indigo-50 border-indigo-200'}`}>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-indigo-600">Total Due</span>
                <span className="text-2xl font-black text-indigo-700">Rs. {total.toLocaleString()}</span>
              </div>
            </div>
            <button type="submit" className={`w-full py-5 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl ${editingSale ? 'bg-amber-600' : 'fuel-gradient'}`}>
              {editingSale ? 'Confirm Edit' : 'Log Transaction'}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <ShoppingCart className="text-slate-400" /> Recent History
          </h2>
          <button onClick={() => storageService.exportToCSV(stationSales, `${currentStation?.code}_sales`)} className="bg-white px-4 py-2 rounded-xl text-[10px] font-black text-slate-600 shadow-sm border border-slate-100 flex items-center gap-2">
            <Download size={14} /> Export CSV
          </button>
        </div>
        <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto shadow-sm">
          <table className="w-full text-left min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-6 py-5">Entity / Time</th>
                <th className="px-6 py-5 text-right">Volume</th>
                <th className="px-6 py-5 text-right">Amount</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stationSales.slice(0, 15).map(sale => {
                const customer = data.accounts.find(a => a.id === sale.customerId);
                return (
                  <tr key={sale.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5">
                      <p className="font-black text-slate-800">{customer?.name || 'Walk-in'}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(sale.date).toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-5 text-right font-bold text-slate-600">{sale.quantity.toFixed(1)} L</td>
                    <td className="px-6 py-5 text-right font-black text-indigo-600">Rs. {sale.total.toLocaleString()}</td>
                    <td className="px-6 py-5 text-center">
                       <div className="flex items-center justify-center gap-2">
                         <button onClick={() => startEdit(sale)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 size={16} /></button>
                         <button onClick={() => deleteSale(sale.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;
