
import React, { useMemo } from 'react';
import { AppData, FuelStation } from '../types';
import { Fuel, Droplets, Activity, Calendar, Zap, Box, TrendingUp, ShieldCheck, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';

interface DashboardProps {
  data: AppData;
  currentStation: FuelStation | null;
}

const Dashboard: React.FC<DashboardProps> = ({ data, currentStation }) => {
  const stationData = useMemo(() => {
    if (!currentStation) return data;
    return {
      ...data,
      tanks: data.tanks.filter(t => t.stationId === currentStation.id),
      sales: data.sales.filter(s => s.stationId === currentStation.id),
      purchases: data.purchases.filter(p => p.stationId === currentStation.id),
    };
  }, [data, currentStation]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const daySales = stationData.sales
        .filter(s => s.date.startsWith(date))
        .reduce((sum, s) => sum + s.total, 0);
      return { 
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }), 
        sales: daySales 
      };
    });
  }, [stationData.sales]);

  const fuelDistribution = useMemo(() => {
    const counts = { Petrol: 0, Diesel: 0, 'Hi-Octane': 0 };
    stationData.tanks.forEach(t => {
      counts[t.fuelType as keyof typeof counts] += t.currentVolume;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [stationData.tanks]);

  const COLORS = ['#f97316', '#10b981', 'var(--theme-primary)'];

  const totalVolume = stationData.tanks.reduce((acc, t) => acc + t.currentVolume, 0);
  const totalCapacity = stationData.tanks.reduce((acc, t) => acc + t.capacity, 0);
  const totalSalesValue = stationData.sales.reduce((acc, s) => acc + s.total, 0);

  return (
    <div className="space-y-6 md:space-y-10 pb-8 md:pb-16">
      {/* Responsive Hero Banner */}
      <div className="relative group">
        <div className="absolute -inset-1 fuel-gradient rounded-[2rem] md:rounded-[3.5rem] blur opacity-10 transition duration-1000"></div>
        <div className="hero-theme rounded-[2rem] md:rounded-[3rem] p-6 md:p-14 text-white relative overflow-hidden shadow-2xl min-h-fit lg:min-h-[460px] flex flex-col justify-center border border-white/10 ring-1 ring-white/5">
          
          {/* Visual Textures */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] md:w-[600px] md:h-[600px] bg-white/5 rounded-full blur-[120px] -mr-40 -mt-40"></div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 md:space-y-8">
              <div className="inline-flex items-center gap-2 md:gap-3 bg-white/5 backdrop-blur-2xl px-4 md:px-6 py-2 md:py-3 rounded-full border border-white/10 shadow-inner">
                <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_12px_rgba(52,211,153,0.6)]"></div>
                <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em] md:tracking-[0.25em] text-white/70">
                  {currentStation?.code || 'Global'} Status: Optimal
                </span>
              </div>
              
              <div>
                <h1 className="text-3xl md:text-5xl lg:text-7xl font-black tracking-tight leading-tight md:leading-[1.05] bg-gradient-to-br from-white via-white to-white/50 bg-clip-text text-transparent">
                  {currentStation ? currentStation.name : 'Central Hub'}
                </h1>
                <p className="text-white/60 text-sm md:text-lg lg:text-xl font-medium mt-4 md:mt-6 max-w-xl leading-relaxed">
                  Monitoring <span className="text-white font-bold">{stationData.tanks.length} reservoirs</span> and <span className="text-white font-bold opacity-80">{stationData.nozzles.length} active nozzles</span>.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 md:gap-5 pt-2">
                 <button className="bg-white text-slate-900 px-6 md:px-10 py-3 md:py-5 rounded-xl md:rounded-[1.75rem] font-black text-xs md:text-base shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-2 md:gap-3 group">
                   {/* Fixed: Removed md:size-22 from className which is not standard and Lucide doesn't support responsive size props */}
                   <ShieldCheck size={22} className="theme-text" /> Compliance Audit
                 </button>
              </div>
            </div>
            
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 md:gap-6">
              <HeroMetric label="Net Sales" value={`Rs. ${totalSalesValue.toLocaleString()}`} icon={<Zap size={18} />} trend="+8%" color="emerald" />
              <HeroMetric label="Stock Level" value={`${(totalVolume / 1000).toFixed(1)}k L`} icon={<Droplets size={18} />} trend="Stable" color="blue" />
              <HeroMetric label="Utilization" value={`${Math.round((totalVolume/totalCapacity)*100 || 0)}%`} icon={<Box size={18} />} trend="Ok" color="amber" />
              <HeroMetric label="Active Ports" value={stationData.nozzles.length.toString()} icon={<Fuel size={18} />} trend="Online" color="indigo" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
        <div className="lg:col-span-2 bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-24 h-24 md:w-40 md:h-40 theme-bg-light rounded-bl-full opacity-50 -mr-6 -mt-6 md:-mr-12 md:-mt-12 group-hover:scale-110 transition-transform"></div>
           <div className="flex justify-between items-center mb-6 md:mb-10 relative z-10">
              <div>
                <h2 className="text-lg md:text-2xl font-black text-slate-800">Operational Velocity</h2>
                <p className="text-xs md:text-sm text-slate-400 font-medium">Weekly revenue trends</p>
              </div>
              <div className="bg-slate-50 p-2 md:p-3 rounded-xl md:rounded-2xl">
                {/* Fixed: Removed invalid responsive prop md:size. Lucide icons do not support responsive size props. */}
                <Calendar className="text-slate-400" size={20} />
              </div>
           </div>
           <div className="h-[280px] md:h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--theme-primary)" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="var(--theme-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', fontWeight: 'bold', fontSize: '12px' }} 
                />
                <Area type="monotone" dataKey="sales" stroke="var(--theme-primary)" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
           <div className="bg-[#1e293b] p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-white shadow-2xl relative overflow-hidden group h-fit">
              <div className="absolute -right-10 -top-10 theme-text opacity-5 group-hover:rotate-6 transition-transform duration-1000 hidden md:block">
                <Activity size={200} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.25em] theme-text mb-6 opacity-80">Health Checks</h3>
              
              <div className="space-y-3 md:space-y-6 relative z-10">
                <HealthRow label="Pressure" status="Normal" icon={<CheckCircle2 className="text-emerald-400" size={14} />} />
                <HealthRow label="Calibration" status="Ok" icon={<CheckCircle2 className="text-emerald-400" size={14} />} />
                {stationData.tanks.some(t => t.currentVolume < t.capacity * 0.2) && (
                   <HealthRow label="Stock" status="Critical" icon={<AlertTriangle className="text-amber-400" size={14} />} />
                )}
              </div>
           </div>

           <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm h-64 md:h-72">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 md:mb-6">Fuel Mix</h3>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  {/* Fixed: Removed md:innerRadius and md:outerRadius props as they are not supported by Recharts Pie component. */}
                  <Pie 
                    data={fuelDistribution} 
                    cx="50%" cy="50%" 
                    innerRadius={65} 
                    outerRadius={85} 
                    paddingAngle={8} 
                    dataKey="value"
                  >
                    {fuelDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

const HealthRow = ({ label, status, icon }: { label: string, status: string, icon: React.ReactNode }) => (
  <div className="flex justify-between items-center bg-white/5 p-3 md:p-4 rounded-xl md:rounded-2xl border border-white/5">
    <span className="text-[10px] md:text-xs font-bold text-slate-400">{label}</span>
    <div className="flex items-center gap-2">
      <span className="text-[10px] md:text-xs font-black text-slate-200">{status}</span>
      {icon}
    </div>
  </div>
);

const HeroMetric = ({ label, value, icon, trend, color }: { label: string, value: string, icon: React.ReactNode, trend?: string, color: 'emerald' | 'blue' | 'amber' | 'indigo' }) => {
  const colorStyles = {
    emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    blue: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    indigo: 'bg-white/10 border-white/10 text-white'
  };

  return (
    <div className={`backdrop-blur-3xl p-4 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] flex flex-col justify-between hover:bg-white/10 transition-all border ${colorStyles[color]} shadow-2xl`}>
      <div className="flex justify-between items-start mb-4 md:mb-6">
        <div className={`p-2 md:p-3 rounded-lg md:rounded-2xl bg-white/10`}>{icon}</div>
        {trend && (
          <div className="text-[8px] md:text-[10px] font-black px-1.5 md:px-2.5 py-0.5 md:py-1 rounded-full bg-white/5 border border-white/10 text-white">
            {trend}
          </div>
        )}
      </div>
      <div>
        <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] opacity-60 mb-1 text-white truncate">{label}</p>
        <p className="text-sm md:text-xl lg:text-2xl font-black tracking-tight text-white">{value}</p>
      </div>
    </div>
  );
};

export default Dashboard;
