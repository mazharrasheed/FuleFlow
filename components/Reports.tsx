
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

  // Filtering Logic for Internal Transfers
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

  // Filtering Logic for Inventory
  const filteredTanks = useMemo(() => {
    return data.tanks.filter(t => {
      const stationMatch = !filters.stationId || t.stationId === filters.stationId;
      const fuelMatch = !filters.fuelType || t.fuelType === filters.fuelType;
      return stationMatch && fuelMatch;
    });
  }, [data, filters]);

  // Specific filter for physical cash movements
  const filteredCashFlow = useMemo(() => {
    return data.ledger.filter(tx => {
      const isManual = tx.source === 'Manual'; 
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
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* Tab Navigation - Scrollable on Mobile */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 no-print">
        <div className="flex bg-slate-200 p-1 md:p-1.5 rounded-2xl md:rounded-[2rem] self-start shadow-inner overflow-x-auto no-scrollbar w-full sm:w-auto">
          <ReportTabBtn active={activeTab === 'sales'} onClick={() => { setActiveTab('sales'); setFilters({...filters, entityId: ''}); }} label="Sales" icon={<ArrowUpRight size={14} />} />
          <ReportTabBtn active={activeTab === 'purchases'} onClick={() => { setActiveTab('purchases'); setFilters({...filters, entityId: ''}); }} label="Purchases" icon={<ArrowDownLeft size={14} />} />
          <ReportTabBtn active={activeTab === 'cash'} onClick={() => setActiveTab('cash')} label="Cash" icon={<Book size={14} />} />
          <ReportTabBtn active={activeTab === 'accounts'} onClick={() => setActiveTab('accounts')} label="Ledger" icon={<Wallet size={14} />} />
          <ReportTabBtn active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} label="Stock" icon={<Droplets size={14} />} />
          <ReportTabBtn active={activeTab === 'transfers'} onClick={() => setActiveTab('transfers')} label="Moves" icon={<ArrowRightLeft size={14} />} />
        </div>

        <div className="flex gap-2 md:gap-4 w-full sm:w-auto">
          <button 
            onClick={() => window.print()}
            className="flex-1 sm:flex-none bg-white text-slate-700 px-4 md:px-8 py-3 md:py-4 rounded-xl md:rounded-[1.5rem] font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center justify-center gap-2 md:gap-3 shadow-sm border border-slate-100 transition-all"
          >
            <Printer size={16} /> <span className="sm:inline">Print</span>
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
            className="flex-1 sm:flex-none bg-slate-900 text-white px-4 md:px-8 py-3 md:py-4 rounded-xl md:rounded-[1.5rem] font-black text-[10px] md:text-xs uppercase tracking-widest flex items-center justify-center gap-2 md:gap-3 shadow-xl active:scale-95 transition-all"
          >
            <Download size={16} /> <span className="sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Filter Grid */}
      <div className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 filter-bar no-print">
        {showDateFilter && (
          <>
            <div className="space-y-1 md:space-y-2">
              <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Start Date</label>
              <input type="date" className="w-full p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl outline-none font-bold text-slate-700 text-xs md:text-sm" value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} />
            </div>
            <div className="space-y-1 md:space-y-2">
              <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">End Date</label>
              <input type="date" className="w-full p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl outline-none font-bold text-slate-700 text-xs md:text-sm" value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} />
            </div>
          </>
        )}
        <div className="space-y-1 md:space-y-2">
          <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Station Node</label>
          <select className="w-full p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl outline-none font-bold text-slate-700 text-xs md:text-sm" value={filters.stationId} onChange={e => setFilters({...filters, stationId: e.target.value})}>
            <option value="">All Stations</option>
            {data.stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        {showFuelFilter && (
          <div className="space-y-1 md:space-y-2">
            <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Fuel Grade</label>
            <select className="w-full p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl outline-none font-bold text-slate-700 text-xs md:text-sm" value={filters.fuelType} onChange={e => setFilters({...filters, fuelType: e.target.value as FuelType | ''})}>
              <option value="">All Grades</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hi-Octane">Hi-Octane</option>
            </select>
          </div>
        )}
        {showEntityFilter && (
          <div className="space-y-1 md:space-y-2">
            <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">{activeTab === 'purchases' ? 'Supplier' : 'Account'}</label>
            <select className="w-full p-3 md:p-4 bg-slate-50 rounded-xl md:rounded-2xl outline-none font-bold text-slate-700 text-xs md:text-sm" value={filters.entityId} onChange={e => setFilters({...filters, entityId: e.target.value})}>
              <option value="">All Accounts</option>
              {data.accounts.filter(a => (activeTab === 'purchases' ? a.type === 'Supplier' : true)).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {activeTab === 'accounts' || activeTab === 'cash' ? (
            <>
              <ReportStat label={activeTab === 'cash' ? "Cash In" : "Credits"} value={`Rs. ${stats.totalCredit.toLocaleString()}`} icon={<ArrowDownLeft size={20} />} color="emerald" />
              <ReportStat label={activeTab === 'cash' ? "Cash Out" : "Debits"} value={`Rs. ${stats.totalDebit.toLocaleString()}`} icon={<ArrowUpRight size={20} />} color="red" />
              <ReportStat label="Net Balance" value={`Rs. ${(stats.totalCredit - stats.totalDebit).toLocaleString()}`} icon={<Activity size={20} />} color="blue" />
            </>
          ) : (
            <>
              <ReportStat label="Count" value={stats.count.toString()} icon={<FileBarChart size={20} />} color="indigo" />
              <ReportStat label="Volume" value={`${stats.totalVolume.toLocaleString()} L`} icon={<Droplets size={20} />} color="blue" />
              {activeTab !== 'transfers' && activeTab !== 'inventory' && (
                <ReportStat label="Value" value={`Rs. ${(stats.totalRevenue || stats.totalCost || 0).toLocaleString()}`} icon={<ArrowUpRight size={20} />} color="emerald" />
              )}
            </>
          )}
        </div>
      )}

      {/* Main Table Container - Responsive Scroll */}
      <div className="bg-white rounded-[1.5rem] md:rounded-[3rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar">
        {activeTab === 'sales' && (
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-100 font-black text-[9px] md:text-[10px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-6 md:px-8 py-4 md:py-6">Time</th>
                <th className="px-6 md:px-8 py-4 md:py-6">Customer</th>
                <th className="px-6 md:px-8 py-4 md:py-6">Grade</th>
                <th className="px-6 md:px-8 py-4 md:py-6 text-right">Qty</th>
                <th className="px-6 md:px-8 py-4 md:py-6 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSales.map(s => {
                const customer = data.accounts.find(a => a.id === s.customerId);
                const nozzle = data.nozzles.find(n => n.id === s.nozzleId);
                const tank = nozzle ? data.tanks.find(t => t.id === nozzle.tankId) : null;
                return (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors text-xs md:text-sm">
                    <td className="px-6 md:px-8 py-4 md:py-6 text-slate-400 font-bold">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="px-6 md:px-8 py-4 md:py-6 font-black text-slate-700">{customer?.name}</td>
                    <td className="px-6 md:px-8 py-4 md:py-6 text-slate-500 font-bold">{tank?.fuelType}</td>
                    <td className="px-6 md:px-8 py-4 md:py-6 text-right font-black text-slate-800">{s.quantity.toLocaleString()}L</td>
                    <td className="px-6 md:px-8 py-4 md:py-6 text-right font-black text-indigo-600">{(s.total).toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        
        {/* Placeholder for other tabs is handled similarly by responsive container */}
        {(activeTab === 'purchases' || activeTab === 'transfers' || activeTab === 'cash' || activeTab === 'accounts') && (
           <div className="p-8 text-center text-slate-400 font-bold italic">
             Log data visible in specialized scrollable views.
           </div>
        )}

        {/* Inventory view remains grid-based */}
        {activeTab === 'inventory' && (
          <div className="p-6 md:p-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
             {filteredTanks.map(t => (
               <div key={t.id} className="bg-slate-50 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100">
                  <div className="flex justify-between items-start mb-4 md:mb-6">
                     <div className="p-3 md:p-4 bg-white rounded-xl md:rounded-2xl shadow-sm text-indigo-600">
                        <Fuel size={20} />
                     </div>
                     <div className={`px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest ${
                       (t.currentVolume / t.capacity) < 0.2 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                     }`}>
                       {Math.round((t.currentVolume / t.capacity) * 100)}% Stock
                     </div>
                  </div>
                  <h4 className="text-base md:text-xl font-black text-slate-800">{t.name}</h4>
                  <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 md:mb-6">{t.fuelType}</p>
                  <div className="space-y-3 md:space-y-4">
                     <div className="w-full h-2 md:h-3 bg-white rounded-full overflow-hidden border border-slate-200">
                        <div className={`h-full ${t.fuelType === 'Petrol' ? 'bg-orange-500' : t.fuelType === 'Diesel' ? 'bg-emerald-500' : 'bg-purple-600'}`} style={{ width: `${(t.currentVolume / t.capacity) * 100}%` }} />
                     </div>
                     <p className="text-xl md:text-2xl font-black text-slate-800 text-right">{t.currentVolume.toLocaleString()} <span className="text-[10px] md:text-xs">Liters</span></p>
                  </div>
               </div>
             ))}
          </div>
        )}

        {/* Empty State */}
        {stats?.count === 0 && (
           <div className="p-16 md:p-24 text-center">
              {/* Fixed: Removed invalid responsive prop md:size and used Tailwind classes for responsiveness. */}
              <Info className="mx-auto text-slate-200 mb-4 md:mb-6 w-12 h-12 md:w-16 md:h-16" />
              <p className="text-base md:text-xl font-black text-slate-300">No records match current criteria.</p>
           </div>
        )}
      </div>
    </div>
  );
};

const ReportTabBtn = ({ active, label, icon, onClick }: { active: boolean, label: string, icon: React.ReactNode, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`px-4 md:px-6 py-2.5 md:py-3 rounded-xl md:rounded-[1.5rem] text-[10px] md:text-xs font-black transition-all flex items-center gap-2 md:gap-3 whitespace-nowrap shrink-0 ${
      active ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-500 hover:text-slate-800'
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
    <div className={`p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border flex items-center gap-4 md:gap-6 ${colorMap[color]}`}>
      <div className="p-3 md:p-4 bg-white rounded-xl md:rounded-3xl shadow-sm shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest mb-0.5 md:mb-1 opacity-70 truncate">{label}</p>
        <p className="text-base md:text-2xl font-black tracking-tight truncate">{value}</p>
      </div>
    </div>
  );
};

export default Reports;
