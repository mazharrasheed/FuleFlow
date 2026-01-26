
import React, { useState, useMemo } from 'react';
import { AppData, FuelType, Transaction } from '../types';
import { storageService } from '../services/storageService';
import { 
  FileBarChart, Filter, Download, Calendar, Search, 
  ArrowUpRight, ArrowDownLeft, Fuel, Droplets, Users, 
  ChevronRight, Info, AlertTriangle, ArrowRightLeft, Printer, Activity, Wallet, Book, TrendingUp
} from 'lucide-react';

interface ReportsProps {
  data: AppData;
}

type ReportTab = 'sales' | 'purchases' | 'inventory' | 'accounts' | 'transfers' | 'cash' | 'profit';

const Reports: React.FC<ReportsProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    stationId: '',
    fuelType: '' as FuelType | '',
    entityId: ''
  });

  const filteredSales = useMemo(() => {
    return (data.sales || []).filter(s => {
      const dateMatch = (!filters.startDate || s.date >= filters.startDate) && (!filters.endDate || s.date <= filters.endDate);
      const stationMatch = !filters.stationId || s.stationId === filters.stationId;
      const customerMatch = !filters.entityId || s.customerId === filters.entityId;
      const nozzle = data.nozzles.find(n => n.id === s.nozzleId);
      const tank = nozzle ? data.tanks.find(t => t.id === nozzle.tankId) : null;
      const fuelMatch = !filters.fuelType || (tank && tank.fuelType === filters.fuelType);
      return dateMatch && stationMatch && customerMatch && fuelMatch;
    });
  }, [data, filters]);

  const stats = useMemo(() => {
    if (activeTab === 'sales' || activeTab === 'profit') {
      const totalVolume = filteredSales.reduce((acc, s) => acc + (s.quantity || 0), 0);
      const totalRevenue = filteredSales.reduce((acc, s) => acc + (s.total || 0), 0);
      const totalCost = filteredSales.reduce((acc, s) => {
        const cp = s.costAtSale || (s.price * 0.8);
        return acc + (cp * (s.quantity || 0));
      }, 0);
      return { totalVolume, totalRevenue, totalCost, profit: totalRevenue - totalCost, count: filteredSales.length };
    }
    return { count: 0 };
  }, [activeTab, filteredSales]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between gap-4 no-print">
        <div className="flex bg-slate-200 p-1 rounded-2xl shadow-inner overflow-x-auto no-scrollbar">
          <ReportTabBtn active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} label="Sales" icon={<ArrowUpRight size={14} />} />
          <ReportTabBtn active={activeTab === 'profit'} onClick={() => setActiveTab('profit')} label="Profit" icon={<TrendingUp size={14} />} />
          <ReportTabBtn active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} label="Stock" icon={<Droplets size={14} />} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        <div className="space-y-1">
          <label className="text-[9px] font-black text-slate-400 uppercase">Station</label>
          <select className="w-full p-3 bg-slate-50 rounded-xl outline-none font-bold text-sm" value={filters.stationId} onChange={e => setFilters({...filters, stationId: e.target.value})}>
            <option value="">All Stations</option>
            {data.stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {stats && activeTab === 'profit' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <ReportStat label="Revenue" value={`Rs. ${stats.totalRevenue.toLocaleString()}`} icon={<ArrowUpRight size={20} />} color="indigo" />
          <ReportStat label="Stock Cost" value={`Rs. ${stats.totalCost.toLocaleString()}`} icon={<ArrowDownLeft size={20} />} color="amber" />
          <ReportStat label="Profit" value={`Rs. ${stats.profit.toLocaleString()}`} icon={<TrendingUp size={20} />} color="emerald" />
        </div>
      )}

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        {activeTab === 'profit' && (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-black text-slate-400">
              <tr>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Details</th>
                <th className="px-8 py-5 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSales.map(s => {
                const cp = s.costAtSale || (s.price * 0.8);
                const profit = s.total - (cp * s.quantity);
                return (
                  <tr key={s.id} className="text-sm hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5 text-slate-400 font-bold">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="px-8 py-5 font-black text-slate-700">{s.quantity.toFixed(1)}L sold</td>
                    <td className="px-8 py-5 text-right font-black text-emerald-600">Rs. {profit.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const ReportTabBtn = ({ active, label, icon, onClick }: { active: boolean, label: string, icon: React.ReactNode, onClick: () => void }) => (
  <button onClick={onClick} className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 ${active ? 'bg-white text-indigo-600 shadow-xl' : 'text-slate-500'}`}>
    {icon} {label}
  </button>
);

const ReportStat = ({ label, value, icon, color }: { label: string, value: string, icon: React.ReactNode, color: string }) => {
  const colorMap: any = { indigo: 'bg-indigo-50 text-indigo-600', amber: 'bg-amber-50 text-amber-600', emerald: 'bg-emerald-50 text-emerald-600' };
  return (
    <div className={`p-6 rounded-[1.5rem] border flex items-center gap-4 ${colorMap[color]}`}>
      <div className="p-3 bg-white rounded-2xl shadow-sm">{icon}</div>
      <div>
        <p className="text-[8px] font-black uppercase tracking-widest mb-0.5 opacity-70">{label}</p>
        <p className="text-xl font-black">{value}</p>
      </div>
    </div>
  );
};

export default Reports;
