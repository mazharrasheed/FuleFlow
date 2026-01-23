
import React, { useState, useMemo } from 'react';
import { AppData, FuelType, Transaction } from '../types';
import { storageService } from '../services/storageService';
import { 
  FileBarChart, Filter, Download, Calendar, Search, 
  ArrowUpRight, ArrowDownLeft, Fuel, Droplets, Users, 
  ChevronRight, Info, AlertTriangle, ArrowRightLeft, Printer, Activity, Wallet, Book
} from 'lucide-react';

interface ReportsProps {
  data: AppData;
}

type ReportTab = 'sales' | 'purchases' | 'inventory' | 'accounts' | 'transfers' | 'cash';

const Reports: React.FC<ReportsProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    stationId: '',
    fuelType: '' as FuelType | '',
    entityId: '' // Customer or Supplier
  });

  // Filtering Logic for Sales
  const filteredSales = useMemo(() => {
    return data.sales.filter(s => {
      const dateMatch = (!filters.startDate || s.date >= filters.startDate) && (!filters.endDate || s.date <= filters.endDate);
      const stationMatch = !filters.stationId || s.stationId === filters.stationId;
      const customerMatch = !filters.entityId || s.customerId === filters.entityId;
      
      const nozzle = data.nozzles.find(n => n.id === s.nozzleId);
      const tank = nozzle ? data.tanks.find(t => t.id === nozzle.tankId) : null;
      const fuelMatch = !filters.fuelType || (tank && tank.fuelType === filters.fuelType);

      return dateMatch && stationMatch && customerMatch && fuelMatch;
    });
  }, [data, filters]);

  // Filtering Logic for Purchases
  const filteredPurchases = useMemo(() => {
    return data.purchases.filter(p => {
      const dateMatch = (!filters.startDate || p.date >= filters.startDate) && (!filters.endDate || p.date <= filters.endDate);
      const stationMatch = !filters.stationId || p.stationId === filters.stationId;
      const supplierMatch = !filters.entityId || p.supplierId === filters.entityId;
      
      const tank = data.tanks.find(t => t.id === p.tankId);
      const fuelMatch = !filters.fuelType || (tank && tank.fuelType === filters.fuelType);

      return dateMatch && stationMatch && supplierMatch && fuelMatch;
    });
  }, [data, filters]);

  // Filtering Logic for Internal Transfers (Fix: Added Fuel Grade check)
  const filteredTransfers = useMemo(() => {
    return data.transfers.filter(tr => {
      const dateMatch = (!filters.startDate || tr.date >= filters.startDate) && (!filters.endDate || tr.date <= filters.endDate);
      const fromTank = data.tanks.find(t => t.id === tr.fromTankId);
      
      const stationMatch = !filters.stationId || (fromTank && fromTank.stationId === filters.stationId);
      const fuelMatch = !filters.fuelType || (fromTank && fromTank.fuelType === filters.fuelType);

      return dateMatch && stationMatch && fuelMatch;
    });
  }, [data, filters]);

  // Filtering Logic for Ledger
  const filteredLedger = useMemo(() => {
    return data.ledger.filter(tx => {
      const dateMatch = (!filters.startDate || tx.date >= filters.startDate) && (!filters.endDate || tx.date <= filters.endDate);
      const accountMatch = !filters.entityId || tx.accountId === filters.entityId;
      return dateMatch && accountMatch;
    });
  }, [data, filters]);

  // Filtering Logic for Inventory (Fix: Added filtering to Stock view)
  const filteredTanks = useMemo(() => {
    return data.tanks.filter(t => {
      const stationMatch = !filters.stationId || t.stationId === filters.stationId;
      const fuelMatch = !filters.fuelType || t.fuelType === filters.fuelType;
      return stationMatch && fuelMatch;
    });
  }, [data, filters]);

  // Specific filter for physical cash movements (Settlements)
  const filteredCashFlow = useMemo(() => {
    return data.ledger.filter(tx => {
      const isManual = tx.source === 'Manual'; // Only show manual payments/receipts
      const dateMatch = (!filters.startDate || tx.date >= filters.startDate) && (!filters.endDate || tx.date <= filters.endDate);
      const accountMatch = !filters.entityId || tx.accountId === filters.entityId;
      return isManual && dateMatch && accountMatch;
    });
  }, [data, filters]);

  // Aggregate Stats
  const stats = useMemo(() => {
    if (activeTab === 'sales') {
      const totalVolume = filteredSales.reduce((acc, s) => acc + s.quantity, 0);
      const totalRevenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
      return { totalVolume, totalRevenue, count: filteredSales.length };
    }
    if (activeTab === 'purchases') {
      const totalVolume = filteredPurchases.reduce((acc, p) => acc + p.quantity, 0);
      const totalCost = filteredPurchases.reduce((acc, p) => acc + (p.quantity * p.purchasePrice), 0);
      return { totalVolume, totalCost, count: filteredPurchases.length };
    }
    if (activeTab === 'transfers') {
      const totalVolume = filteredTransfers.reduce((acc, tr) => acc + tr.quantity, 0);
      return { totalVolume, count: filteredTransfers.length };
    }
    if (activeTab === 'inventory') {
      const totalVolume = filteredTanks.reduce((acc, t) => acc + t.currentVolume, 0);
      return { totalVolume, count: filteredTanks.length };
    }
    if (activeTab === 'accounts' || activeTab === 'cash') {
      const records = activeTab === 'cash' ? filteredCashFlow : filteredLedger;
      const totalCredit = records.filter(l => l.type === 'Credit').reduce((acc, l) => acc + l.amount, 0);
      const totalDebit = records.filter(l => l.type === 'Debit').reduce((acc, l) => acc + l.amount, 0);
      return { totalCredit, totalDebit, count: records.length };
    }
    return null;
  }, [activeTab, filteredSales, filteredPurchases, filteredLedger, filteredCashFlow, filteredTransfers, filteredTanks]);

  const showFuelFilter = activeTab !== 'accounts' && activeTab !== 'cash';
  const showDateFilter = activeTab !== 'inventory';
  const showEntityFilter = activeTab === 'sales' || activeTab === 'purchases' || activeTab === 'accounts' || activeTab === 'cash';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Report Header & Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 no-print">
        <div className="flex bg-slate-200 p-1.5 rounded-[2rem] self-start shadow-inner flex-wrap">
          <ReportTabBtn active={activeTab === 'sales'} onClick={() => { setActiveTab('sales'); setFilters({...filters, entityId: ''}); }} label="Sales" icon={<ArrowUpRight size={16} />} />
          <ReportTabBtn active={activeTab === 'purchases'} onClick={() => { setActiveTab('purchases'); setFilters({...filters, entityId: ''}); }} label="Purchases" icon={<ArrowDownLeft size={16} />} />
          <ReportTabBtn active={activeTab === 'cash'} onClick={() => setActiveTab('cash')} label="Cash Book" icon={<Book size={16} />} />
          <ReportTabBtn active={activeTab === 'accounts'} onClick={() => setActiveTab('accounts')} label="Full Ledger" icon={<Wallet size={16} />} />
          <ReportTabBtn active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} label="Stock" icon={<Droplets size={16} />} />
          <ReportTabBtn active={activeTab === 'transfers'} onClick={() => setActiveTab('transfers')} label="Movements" icon={<ArrowRightLeft size={16} />} />
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => window.print()}
            className="bg-white text-slate-700 px-8 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-sm border border-slate-100 hover:bg-slate-50 transition-all"
          >
            <Printer size={18} /> Print Report
          </button>
          <button 
            onClick={() => storageService.exportToCSV(
              activeTab === 'sales' ? filteredSales : 
              activeTab === 'purchases' ? filteredPurchases : 
              activeTab === 'accounts' ? filteredLedger :
              activeTab === 'cash' ? filteredCashFlow :
              activeTab === 'transfers' ? filteredTransfers : filteredTanks, 
              `fuel_report_${activeTab}_${new Date().toISOString().split('T')[0]}`
            )}
            className="bg-slate-900 text-white px-8 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      {/* Print-Only Header */}
      <div className="hidden print-only mb-12 border-b-2 border-slate-900 pb-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">FuelFlow Pro Audit</h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Node Context: {data.stations.find(s => s.id === filters.stationId)?.name || 'Consolidated Network'}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Report View</p>
            <p className="text-lg font-black text-indigo-600 uppercase">{activeTab === 'cash' ? 'CASH BOOK' : activeTab === 'accounts' ? 'FINANCIAL LEDGER' : activeTab === 'transfers' ? 'INTERNAL MOVEMENTS' : activeTab} Audit</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Ref: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* Global Filter Bar */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 filter-bar no-print">
        {showDateFilter && (
          <>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Start Date</label>
              <input type="date" className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">End Date</label>
              <input type="date" className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} />
            </div>
          </>
        )}
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Station Node</label>
          <select className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" value={filters.stationId} onChange={e => setFilters({...filters, stationId: e.target.value})}>
            <option value="">All Stations</option>
            {data.stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        {showFuelFilter && (
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Fuel Grade</label>
            <select className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" value={filters.fuelType} onChange={e => setFilters({...filters, fuelType: e.target.value as FuelType | ''})}>
              <option value="">All Grades</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hi-Octane">Hi-Octane</option>
            </select>
          </div>
        )}
        {showEntityFilter && (
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">{activeTab === 'purchases' ? 'Supplier' : 'Account Identity'}</label>
            <select className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" value={filters.entityId} onChange={e => setFilters({...filters, entityId: e.target.value})}>
              <option value="">All Accounts</option>
              {data.accounts.filter(a => (activeTab === 'purchases' ? a.type === 'Supplier' : true)).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Analytics Summary */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeTab === 'accounts' || activeTab === 'cash' ? (
            <>
              <ReportStat label={activeTab === 'cash' ? "Total Cash Received" : "Ledger Credits"} value={`Rs. ${stats.totalCredit.toLocaleString()}`} icon={<ArrowDownLeft size={24} />} color="emerald" />
              <ReportStat label={activeTab === 'cash' ? "Total Cash Paid" : "Ledger Debits"} value={`Rs. ${stats.totalDebit.toLocaleString()}`} icon={<ArrowUpRight size={24} />} color="red" />
              <ReportStat label={activeTab === 'cash' ? "Net Cash Flow" : "Net Balance Movement"} value={`Rs. ${(stats.totalCredit - stats.totalDebit).toLocaleString()}`} icon={<Activity size={24} />} color="blue" />
            </>
          ) : (
            <>
              <ReportStat label="Records Found" value={stats.count.toString()} icon={<FileBarChart size={24} />} color="indigo" />
              <ReportStat label="Total Volume" value={`${stats.totalVolume.toLocaleString()} L`} icon={<Droplets size={24} />} color="blue" />
              {activeTab !== 'transfers' && activeTab !== 'inventory' && (
                <ReportStat label={activeTab === 'sales' ? "Net Sales Value" : "Procurement Cost"} value={`Rs. ${(stats.totalRevenue || stats.totalCost || 0).toLocaleString()}`} icon={<ArrowUpRight size={24} />} color="emerald" />
              )}
              {(activeTab === 'transfers' || activeTab === 'inventory') && (
                <ReportStat label={activeTab === 'inventory' ? "Avg Tank Fill" : "Avg Transfer Size"} value={`${(stats.totalVolume / (stats.count || 1)).toFixed(1)} L`} icon={activeTab === 'inventory' ? <Fuel size={24} /> : <ArrowRightLeft size={24} />} color="emerald" />
              )}
            </>
          )}
        </div>
      )}

      {/* Main Report Table Area */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        
        {/* Sales Table */}
        {activeTab === 'sales' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-8 py-6">Time</th>
                <th className="px-8 py-6">Customer</th>
                <th className="px-8 py-6">Grade</th>
                <th className="px-8 py-6 text-right">Qty</th>
                <th className="px-8 py-6 text-right">Total (Rs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSales.map(s => {
                const customer = data.accounts.find(a => a.id === s.customerId);
                const nozzle = data.nozzles.find(n => n.id === s.nozzleId);
                const tank = nozzle ? data.tanks.find(t => t.id === nozzle.tankId) : null;
                return (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-xs font-bold text-slate-800">{new Date(s.date).toLocaleString()}</td>
                    <td className="px-8 py-6 font-black text-slate-700">{customer?.name}</td>
                    <td className="px-8 py-6 text-xs text-slate-500 font-bold">{tank?.fuelType}</td>
                    <td className="px-8 py-6 text-right font-black text-slate-800">{s.quantity.toLocaleString()}L</td>
                    <td className="px-8 py-6 text-right font-black text-indigo-600">{(s.total).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Purchases Table */}
        {activeTab === 'purchases' && (
          <table className="w-full text-left">
             <thead className="bg-slate-50 border-b border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-8 py-6">Time</th>
                <th className="px-8 py-6">Supplier</th>
                <th className="px-8 py-6">Reservoir</th>
                <th className="px-8 py-6 text-right">Qty</th>
                <th className="px-8 py-6 text-right">Cost (Rs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredPurchases.map(p => {
                const supplier = data.accounts.find(a => a.id === p.supplierId);
                const tank = data.tanks.find(t => t.id === p.tankId);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-xs font-bold text-slate-800">{new Date(p.date).toLocaleString()}</td>
                    <td className="px-8 py-6 font-black text-slate-700">{supplier?.name}</td>
                    <td className="px-8 py-6 text-xs text-slate-500">{tank?.name}</td>
                    <td className="px-8 py-6 text-right font-black text-emerald-600">+{p.quantity.toLocaleString()}L</td>
                    <td className="px-8 py-6 text-right font-black text-slate-900">{(p.quantity * p.purchasePrice).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Internal Movements (Transfers) Table */}
        {activeTab === 'transfers' && (
          <table className="w-full text-left">
             <thead className="bg-slate-50 border-b border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-8 py-6">Time</th>
                <th className="px-8 py-6">From Reservoir</th>
                <th className="px-8 py-6">To Reservoir</th>
                <th className="px-8 py-6 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTransfers.map(tr => {
                const from = data.tanks.find(t => t.id === tr.fromTankId);
                const to = data.tanks.find(t => t.id === tr.toTankId);
                return (
                  <tr key={tr.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-xs font-bold text-slate-800">{new Date(tr.date).toLocaleString()}</td>
                    <td className="px-8 py-6 font-black text-slate-700">{from?.name || 'Unknown'}</td>
                    <td className="px-8 py-6 font-black text-slate-700">{to?.name || 'Unknown'}</td>
                    <td className="px-8 py-6 text-right font-black text-indigo-600">{tr.quantity.toLocaleString()} L</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Cash Book Table (ONLY Manual Payments) */}
        {activeTab === 'cash' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-8 py-6">Time</th>
                <th className="px-8 py-6">Party Identity</th>
                <th className="px-8 py-6">Memo / Description</th>
                <th className="px-8 py-6 text-right">Cash Movement</th>
                <th className="px-8 py-6 text-right">Amount (Rs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCashFlow.map(tx => {
                const account = data.accounts.find(a => a.id === tx.accountId);
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-xs font-bold text-slate-800">{new Date(tx.date).toLocaleString()}</td>
                    <td className="px-8 py-6">
                      <p className="font-black text-slate-700">{account?.name || 'Manual Adjustment'}</p>
                      <p className="text-[10px] font-black uppercase text-slate-400">{account?.type}</p>
                    </td>
                    <td className="px-8 py-6 text-xs text-slate-500 italic">{tx.description}</td>
                    <td className="px-8 py-6 text-right">
                       <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                         tx.type === 'Credit' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'
                       }`}>
                         {tx.type === 'Credit' ? 'Cash Received IN' : 'Cash Paid OUT'}
                       </span>
                    </td>
                    <td className={`px-8 py-6 text-right font-black text-xl ${tx.type === 'Credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.type === 'Credit' ? '+' : '-'}{tx.amount.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Full Ledger Table (Everything) */}
        {activeTab === 'accounts' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-8 py-6">Time</th>
                <th className="px-8 py-6">Account</th>
                <th className="px-8 py-6">Source</th>
                <th className="px-8 py-6">Details</th>
                <th className="px-8 py-6 text-right">Amount (Rs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLedger.map(tx => {
                const account = data.accounts.find(a => a.id === tx.accountId);
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 text-xs font-bold text-slate-800">{new Date(tx.date).toLocaleString()}</td>
                    <td className="px-8 py-6 font-black text-slate-700">{account?.name || 'General'}</td>
                    <td className="px-8 py-6">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${tx.source === 'Manual' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                        {tx.source || 'System'}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-xs text-slate-400">{tx.description}</td>
                    <td className={`px-8 py-6 text-right font-black ${tx.type === 'Credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {tx.type === 'Credit' ? '+' : '-'}{tx.amount.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {/* Inventory Report (Fix: Integrated filtering into inventory view) */}
        {activeTab === 'inventory' && (
          <div className="p-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {filteredTanks.map(t => (
               <div key={t.id} className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <div className="flex justify-between items-start mb-6">
                     <div className="p-4 bg-white rounded-2xl shadow-sm text-indigo-600">
                        <Fuel size={24} />
                     </div>
                     <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                       (t.currentVolume / t.capacity) < 0.2 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                     }`}>
                       {Math.round((t.currentVolume / t.capacity) * 100)}% Stock
                     </div>
                  </div>
                  <h4 className="text-xl font-black text-slate-800">{t.name}</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">{t.fuelType}</p>
                  <div className="space-y-4">
                     <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-slate-200">
                        <div className={`h-full ${t.fuelType === 'Petrol' ? 'bg-orange-500' : t.fuelType === 'Diesel' ? 'bg-emerald-500' : 'bg-purple-600'}`} style={{ width: `${(t.currentVolume / t.capacity) * 100}%` }} />
                     </div>
                     <p className="text-2xl font-black text-slate-800 text-right">{t.currentVolume.toLocaleString()} <span className="text-xs">Liters</span></p>
                  </div>
               </div>
             ))}
          </div>
        )}

        {/* Empty State */}
        {((activeTab === 'sales' && filteredSales.length === 0) || 
          (activeTab === 'purchases' && filteredPurchases.length === 0) ||
          (activeTab === 'transfers' && filteredTransfers.length === 0) ||
          (activeTab === 'cash' && filteredCashFlow.length === 0) ||
          (activeTab === 'inventory' && filteredTanks.length === 0) ||
          (activeTab === 'accounts' && filteredLedger.length === 0)) && (
           <div className="p-24 text-center">
              <Info className="mx-auto text-slate-200 mb-6" size={64} />
              <p className="text-xl font-black text-slate-300">Telemetry clear. No records match current criteria.</p>
           </div>
        )}
      </div>
    </div>
  );
};

const ReportTabBtn = ({ active, label, icon, onClick }: { active: boolean, label: string, icon: React.ReactNode, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`px-6 py-3 rounded-[1.5rem] text-xs font-black transition-all flex items-center gap-3 ${
      active ? 'bg-white text-indigo-600 shadow-xl scale-105' : 'text-slate-500 hover:text-slate-800'
    }`}
  >
    {icon} {label}
  </button>
);

const ReportStat = ({ label, value, icon, color }: { label: string, value: string, icon: React.ReactNode, color: string }) => {
  const colorMap: any = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-red-50 text-red-600 border-red-100'
  };
  return (
    <div className={`p-8 rounded-[2.5rem] border flex items-center gap-6 ${colorMap[color]}`}>
      <div className="p-4 bg-white rounded-3xl shadow-sm">{icon}</div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">{label}</p>
        <p className="text-2xl font-black tracking-tight">{value}</p>
      </div>
    </div>
  );
};

export default Reports;
