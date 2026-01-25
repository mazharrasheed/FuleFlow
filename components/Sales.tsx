
import React, { useState, useMemo } from 'react';
import { AppData, Nozzle, Account, Sale, Transaction, FuelStation } from '../types';
import { ShoppingCart, User, Download, PlusCircle, CheckCircle2, Zap, AlertTriangle } from 'lucide-react';
import { storageService } from '../services/storageService';

interface SalesProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
  currentStation: FuelStation | null;
}

const Sales: React.FC<SalesProps> = ({ data, setData, currentStation }) => {
  const [saleForm, setSaleForm] = useState({
    nozzleId: '',
    customerId: data.accounts.find(a => a.type === 'Customer')?.id || '',
    quantity: 0,
  });

  const [lastSuccess, setLastSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stationTanks = useMemo(() => 
    data.tanks.filter(t => t.stationId === currentStation?.id),
  [data.tanks, currentStation]);

  const stationNozzles = useMemo(() => 
    data.nozzles.filter(n => stationTanks.some(t => t.id === n.tankId)),
  [data.nozzles, stationTanks]);

  const selectedNozzle = data.nozzles.find(n => n.id === saleForm.nozzleId);
  const selectedTank = selectedNozzle ? data.tanks.find(t => t.id === selectedNozzle.tankId) : null;
  const currentPrice = selectedTank?.salePrice || 0;
  const total = saleForm.quantity * currentPrice;

  const handleSale = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!saleForm.nozzleId || !saleForm.customerId || saleForm.quantity <= 0 || !currentStation) {
      setError("Please select a nozzle and enter a valid quantity.");
      return;
    }

    if (!selectedTank || selectedTank.currentVolume < saleForm.quantity) {
      setError(`Stock Error: Insufficient volume in ${selectedTank?.name || 'reservoir'}.`);
      return;
    }

    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      stationId: currentStation.id,
      nozzleId: saleForm.nozzleId,
      customerId: saleForm.customerId,
      quantity: saleForm.quantity,
      price: currentPrice,
      total: total,
    };

    setData(prev => {
      const updatedTanks = prev.tanks.map(t => 
        t.id === selectedTank.id ? { ...t, currentVolume: t.currentVolume - saleForm.quantity } : t
      );
      
      const newLedgerEntry: Transaction = {
        id: Date.now().toString() + '-l',
        date: sale.date,
        accountId: sale.customerId,
        amount: sale.total,
        type: 'Debit',
        description: `Sale: ${sale.quantity}L ${selectedTank.fuelType} via ${selectedNozzle.name}`,
        source: 'System'
      };

      const updatedAccounts = prev.accounts.map(a => 
        a.id === sale.customerId ? { ...a, balance: a.balance + sale.total } : a
      );

      return {
        ...prev,
        tanks: updatedTanks,
        sales: [sale, ...prev.sales],
        accounts: updatedAccounts,
        ledger: [newLedgerEntry, ...prev.ledger],
      };
    });

    setLastSuccess(`Success! ${saleForm.quantity}L Dispatched`);
    setSaleForm({ ...saleForm, quantity: 0 });
    setTimeout(() => setLastSuccess(null), 3000);
  };

  const stationSales = useMemo(() => 
    data.sales.filter(s => s.stationId === currentStation?.id),
  [data.sales, currentStation]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-10">
      <div className="lg:col-span-1">
        <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-xl border border-slate-100 lg:sticky lg:top-32">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <h2 className="text-lg md:text-2xl font-black flex items-center gap-3 text-slate-800">
              <Zap className="text-indigo-600 size-5 md:size-6" /> {currentStation?.code} POS
            </h2>
            {lastSuccess && (
              <div className="flex items-center gap-1 text-emerald-600 text-[10px] md:text-xs font-bold animate-bounce truncate ml-2">
                <CheckCircle2 size={14} /> {lastSuccess}
              </div>
            )}
          </div>
          
          <form onSubmit={handleSale} className="space-y-4 md:space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex items-start gap-2 animate-in fade-in">
                <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                <p className="text-[10px] md:text-xs font-bold text-red-600 leading-tight">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Source Nozzle</label>
              <select required className="w-full p-3 md:p-4 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 text-slate-800 font-bold text-sm"
                value={saleForm.nozzleId} onChange={e => { setSaleForm({...saleForm, nozzleId: e.target.value}); setError(null); }}>
                <option value="">Select Nozzle...</option>
                {stationNozzles.map(n => {
                  const t = data.tanks.find(tank => tank.id === n.tankId);
                  return <option key={n.id} value={n.id}>{n.name} • {t?.fuelType} ({t?.currentVolume.toLocaleString()}L)</option>;
                })}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Customer / Ledger</label>
              <select required className="w-full p-3 md:p-4 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 text-slate-800 font-bold text-sm"
                value={saleForm.customerId} onChange={e => { setSaleForm({...saleForm, customerId: e.target.value}); setError(null); }}>
                {data.accounts.filter(a => a.type === 'Customer').map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Quantity (L)</label>
                <input required type="number" min="0" step="0.01" className="w-full p-3 md:p-4 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl outline-none focus:ring-4 focus:ring-indigo-50 font-black text-lg md:text-xl text-slate-800"
                  value={saleForm.quantity} onChange={e => { setSaleForm({...saleForm, quantity: Number(e.target.value)}); setError(null); }} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">Rate / L</label>
                <div className="p-3 md:p-4 bg-slate-100 border border-slate-100 rounded-xl md:rounded-2xl text-slate-400 font-black text-lg md:text-xl flex items-center justify-center">
                  {currentPrice}
                </div>
              </div>
            </div>

            <div className="p-4 md:p-6 bg-indigo-50 rounded-[1.5rem] md:rounded-[2rem] border border-indigo-100 shadow-inner">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <span className="text-indigo-600 font-black uppercase text-[10px] md:text-xs tracking-wider">Net Payable</span>
                <span className="text-2xl md:text-3xl font-black text-indigo-700 tracking-tighter">Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            <button type="submit" className="w-full py-4 md:py-5 fuel-gradient hover:shadow-2xl active:scale-95 text-white rounded-xl md:rounded-2xl font-black text-base md:text-lg transition-all shadow-lg shadow-indigo-100">
              Finalize Dispatch
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4 md:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 px-2">
          <h2 className="text-lg md:text-2xl font-black flex items-center gap-2 text-slate-800">
            <ShoppingCart className="text-slate-400" size={20} /> Sales Log
          </h2>
          <button onClick={() => storageService.exportToCSV(stationSales, `${currentStation?.code}_sales`)} className="flex items-center justify-center gap-2 bg-white px-4 py-2 md:px-5 md:py-2.5 rounded-xl md:rounded-2xl text-[10px] md:text-sm font-black text-slate-600 hover:text-indigo-600 shadow-sm border border-slate-100 transition-all">
            <Download size={16} /> Export
          </button>
        </div>
        
        <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 overflow-x-auto shadow-sm no-scrollbar">
          <table className="w-full text-left min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-6 md:px-8 py-4 md:py-5 text-center">Ref</th>
                <th className="px-6 md:px-8 py-4 md:py-5">Partner</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-right">Volume</th>
                <th className="px-6 md:px-8 py-4 md:py-5 text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 font-medium">
              {stationSales.slice(0, 15).map(sale => {
                const customer = data.accounts.find(a => a.id === sale.customerId);
                return (
                  <tr key={sale.id} className="text-[12px] md:text-sm hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 md:px-8 py-4 md:py-5 text-center text-slate-300 font-mono text-[10px]">#{sale.id.slice(-5)}</td>
                    <td className="px-6 md:px-8 py-4 md:py-5">
                      <p className="font-black text-slate-800 truncate max-w-[120px] md:max-w-none">{customer?.name}</p>
                      <p className="text-[9px] md:text-[10px] text-slate-400">{new Date(sale.date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right">
                       <span className="bg-slate-100 px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-black text-slate-600">{sale.quantity.toFixed(1)} L</span>
                    </td>
                    <td className="px-6 md:px-8 py-4 md:py-5 text-right font-black text-indigo-600 md:text-lg">Rs. {sale.total.toLocaleString()}</td>
                  </tr>
                );
              })}
              {stationSales.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-16 md:py-20 text-center text-slate-300 italic font-bold">No station transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;
