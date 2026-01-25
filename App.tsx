
import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { storageService } from './services/storageService';
import { AppData, FuelStation } from './types';
import { LayoutDashboard, Fuel, ShoppingCart, Users, Truck, LogOut, ChevronRight, Bell, Settings, Building2, MapPin, Shield, UserCircle, ArrowRightLeft, Droplets, FileBarChart, Palette, Database, Download, Menu, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import Accounts from './components/Accounts';
import Purchases from './components/Purchases';
import Stations from './components/Stations';
import UsersManagement from './components/UsersManagement';
import Profile from './components/Profile';
import Transfers from './components/Transfers';
import Reports from './components/Reports';

const THEMES = [
  { id: 'midnight', name: 'Nordic', color: '#475569' },
  { id: 'default', name: 'Oceanic', color: '#6366f1' },
  { id: 'emerald', name: 'Forest', color: '#10b981' },
  { id: 'rose', name: 'Lava', color: '#f43f5e' },
  { id: 'amber', name: 'Desert', color: '#f59e0b' },
  { id: 'violet', name: 'Cyber', color: '#a855f7' }
];

const AppContent: React.FC = () => {
  const { isAuthenticated, login, logout, user } = useAuth();
  const [data, setData] = useState<AppData>(storageService.loadData());
  const [activeView, setActiveView] = useState<'dashboard' | 'inventory' | 'sales' | 'accounts' | 'purchases' | 'stations' | 'users' | 'profile' | 'transfers' | 'reports'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Start with 'midnight' (Slate) as requested
  const [themeId, setThemeId] = useState(localStorage.getItem('fuel_theme') || 'midnight');
  
  const [authForm, setAuthForm] = useState({ username: 'admin', password: 'admin' });
  
  const [currentStationId, setCurrentStationId] = useState<string>(() => {
    const savedUser = localStorage.getItem('fuel_user');
    if (savedUser) {
      const u = JSON.parse(savedUser);
      if (u.role === 'operator' && u.stationId) return u.stationId;
    }
    return data.stations[0]?.id || '';
  });

  useEffect(() => {
    storageService.saveData(data);
    if (data.stations.length > 0 && !data.stations.find(s => s.id === currentStationId)) {
      if (!(user?.role === 'operator' && user.stationId)) {
         setCurrentStationId(data.stations[0].id);
      }
    }
  }, [data, user]);

  useEffect(() => {
    document.body.setAttribute('data-theme', themeId);
    localStorage.setItem('fuel_theme', themeId);
  }, [themeId]);

  const currentStation = useMemo(() => 
    data.stations.find(s => s.id === currentStationId) || null, 
  [data.stations, currentStationId]);

  const toggleTheme = () => {
    const currentIndex = THEMES.findIndex(t => t.id === themeId);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    setThemeId(THEMES[nextIndex].id);
  };

  const handleGlobalExport = () => {
    storageService.exportFullBackup(data);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-inter transition-colors duration-700">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-10">
          <Droplets className="absolute -top-10 -left-10 w-48 h-48 md:w-96 md:h-96 text-slate-400 rotate-12 animate-pulse" />
          <Fuel className="absolute bottom-10 right-10 w-64 h-64 md:w-[30rem] md:h-[30rem] text-slate-500 -rotate-12" />
        </div>

        <div className="bg-white/95 backdrop-blur-2xl w-full max-w-md rounded-[2.5rem] md:rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] p-8 md:p-12 space-y-8 md:space-y-10 relative z-10 border border-white/20">
          <div className="text-center">
            <div className="inline-flex p-4 md:p-6 fuel-gradient rounded-[1.5rem] md:rounded-[2rem] mb-6 md:mb-8 shadow-2xl shadow-slate-900/20 relative">
              <Fuel className="w-8 h-8 md:w-12 md:h-12 text-white" />
              <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2 w-4 h-4 md:w-6 md:h-6 bg-emerald-500 border-2 md:border-4 border-white rounded-full status-pulse"></div>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2">FuelFlow Pro</h1>
            <p className="text-slate-400 font-semibold uppercase tracking-[0.2em] text-[8px] md:text-[10px]">Industrial Management Hub</p>
          </div>
          
          <form className="space-y-4 md:space-y-6" onSubmit={(e) => {
            e.preventDefault();
            login(authForm.username, authForm.password).catch(err => alert(err.message));
          }}>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Operator ID</label>
              <div className="relative">
                <input 
                  className="w-full p-4 md:p-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none focus:ring-4 theme-ring transition-all font-bold text-slate-700" 
                  placeholder="Enter username..." 
                  value={authForm.username} 
                  onChange={e => setAuthForm({...authForm, username: e.target.value})} 
                />
                <UserCircle className="absolute right-4 md:right-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Access Passcode</label>
              <div className="relative">
                <input 
                  type="password" 
                  className="w-full p-4 md:p-5 bg-slate-50 border border-slate-100 rounded-2xl md:rounded-3xl outline-none focus:ring-4 theme-ring transition-all font-bold text-slate-700" 
                  placeholder="••••••••" 
                  value={authForm.password} 
                  onChange={e => setAuthForm({...authForm, password: e.target.value})} 
                />
                <Shield className="absolute right-4 md:right-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              </div>
            </div>
            <button className="w-full py-4 md:py-6 fuel-gradient text-white rounded-[1.5rem] md:rounded-[2rem] font-black text-base md:text-lg shadow-2xl hover:scale-[1.02] active:scale-95 transition-all">
              Initialize Connection
            </button>
            <div className="pt-2 md:pt-4 flex flex-col items-center gap-1 md:gap-2 text-center">
              <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Enterprise Edition 3.5.2</span>
              <p className="text-[9px] text-slate-400">Default: admin / admin</p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const navigationItems = (
    <>
      <NavItem icon={<LayoutDashboard />} label="Dashboard" active={activeView === 'dashboard'} onClick={() => { setActiveView('dashboard'); setIsSidebarOpen(false); }} />
      <NavItem icon={<ShoppingCart />} label="Sales Terminal" active={activeView === 'sales'} onClick={() => { setActiveView('sales'); setIsSidebarOpen(false); }} />
      <NavItem icon={<Fuel />} label="Tanks & Nozzles" active={activeView === 'inventory'} onClick={() => { setActiveView('inventory'); setIsSidebarOpen(false); }} />
      <NavItem icon={<ArrowRightLeft />} label="Stock Transfer" active={activeView === 'transfers'} onClick={() => { setActiveView('transfers'); setIsSidebarOpen(false); }} />
      <NavItem icon={<Truck />} label="Procurement" active={activeView === 'purchases'} onClick={() => { setActiveView('purchases'); setIsSidebarOpen(false); }} />
      <NavItem icon={<Users />} label="Partner Accounts" active={activeView === 'accounts'} onClick={() => { setActiveView('accounts'); setIsSidebarOpen(false); }} />
      <div className="h-4"></div>
      <NavItem icon={<FileBarChart />} label="Strategic Reports" active={activeView === 'reports'} onClick={() => { setActiveView('reports'); setIsSidebarOpen(false); }} />
      <NavItem icon={<Building2 />} label="Station Network" active={activeView === 'stations'} onClick={() => { setActiveView('stations'); setIsSidebarOpen(false); }} />
      
      {user?.role === 'admin' && (
        <>
          <div className="h-2 border-t border-white/5 mx-4 my-4"></div>
          <NavItem icon={<Shield />} label="Security & Users" active={activeView === 'users'} onClick={() => { setActiveView('users'); setIsSidebarOpen(false); }} />
        </>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-[70] w-72 md:w-80 sidebar-theme flex flex-col p-6 shadow-2xl border-r border-white/5 border-l-[10px] theme-border transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="flex items-center justify-between lg:justify-start gap-4 mb-8 px-4">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveView('dashboard')}>
            <div className="p-2 md:p-2.5 theme-bg rounded-2xl shadow-lg transition-transform hover:scale-110">
              <Fuel className="text-white w-6 h-6 md:w-7 md:h-7" />
            </div>
            <div>
              <span className="text-xl md:text-2xl font-black tracking-tighter text-white block">FuelFlow</span>
              <span className="text-[8px] md:text-[10px] font-black theme-text uppercase tracking-[0.2em] opacity-80 brightness-150">Enterprise 3.0</span>
            </div>
          </div>
          <button className="lg:hidden text-white" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="mb-8 px-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-3 px-1">Active Terminal</label>
          <div className="relative group">
            <select 
              disabled={user?.role === 'operator'}
              className="w-full bg-white/5 border border-white/10 text-slate-300 p-3 md:p-4 rounded-2xl text-xs font-black appearance-none outline-none focus:ring-2 theme-ring cursor-pointer transition-all disabled:opacity-50"
              value={currentStationId}
              onChange={e => setCurrentStationId(e.target.value)}
            >
              {data.stations.map(s => (
                <option key={s.id} value={s.id} className="bg-slate-900">{s.name} ({s.code})</option>
              ))}
            </select>
            <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none group-hover:theme-text transition-colors" size={14} />
          </div>
        </div>
        
        <nav className="flex-1 space-y-1 md:space-y-2 overflow-y-auto no-scrollbar pb-10">
          {navigationItems}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="bg-white/5 p-4 md:p-5 rounded-[1.5rem] md:rounded-[2rem] flex items-center gap-3 md:gap-4 border border-white/5 hover:bg-white/10 transition-all cursor-pointer" onClick={() => { setActiveView('profile'); setIsSidebarOpen(false); }}>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl theme-bg flex items-center justify-center font-black text-white text-lg md:text-xl">
              {user?.fullName[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs md:text-sm font-black text-white truncate">{user?.fullName.split(' ')[0]}</p>
              <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-wider">{user?.role}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); logout(); }} className="p-2 text-slate-500 hover:text-red-400 transition-colors"><LogOut size={18} /></button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen bg-slate-50/50 lg:ml-80 transition-all duration-300">
        <header className="px-4 md:px-10 py-4 md:py-8 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
          <div className="flex items-center gap-3">
             <button 
                className="lg:hidden p-2 text-slate-600 bg-white rounded-xl shadow-sm border border-slate-100 active:scale-95 transition-transform"
                onClick={() => setIsSidebarOpen(true)}
             >
                <Menu size={20} />
             </button>
             <div className="h-6 md:h-8 w-1 theme-bg rounded-full hidden sm:block"></div>
             <div>
               <h2 className="text-lg md:text-2xl font-black text-slate-900 capitalize tracking-tight leading-tight">
                 {activeView === 'reports' ? 'Reports Center' : activeView}
               </h2>
               <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:block">
                 Operator Context: <span className="theme-text">{currentStation?.name || 'Network Root'}</span>
               </p>
             </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
             <button 
                onClick={handleGlobalExport}
                className="flex items-center gap-2 px-3 md:px-6 py-2 md:py-3 bg-slate-900 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all group"
                title="Download Master CSV Backup"
             >
               {/* Fixed: Removed non-standard responsive class md:size-16 from className */}
               <Database size={16} className="group-hover:rotate-12 transition-transform" />
               <span className="hidden sm:inline">Export</span>
             </button>

             <button 
                onClick={toggleTheme}
                className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl md:rounded-2xl theme-text shadow-sm border border-slate-100 hover:scale-110 active:scale-95 transition-all group"
                title={`Theme: ${THEMES.find(t => t.id === themeId)?.name}`}
             >
               {/* Fixed: Removed non-standard responsive class md:size-20 from className */}
               <Palette size={20} className="group-hover:rotate-45 transition-transform" />
             </button>
             
             <div className="flex bg-slate-100 p-1 rounded-xl md:p-1.5 md:rounded-2xl">
               {/* Fixed: Removed invalid responsive prop md:size and updated size */}
               <button onClick={() => setActiveView('profile')} className="p-1.5 md:p-2 text-slate-400 hover:theme-text hover:bg-white rounded-lg md:rounded-xl transition-all shadow-sm"><UserCircle size={18} /></button>
               <button className="hidden sm:block p-2 text-slate-400 hover:theme-text hover:bg-white rounded-xl transition-all shadow-sm"><Bell size={18} /></button>
               <button className="hidden sm:block p-2 text-slate-400 hover:theme-text hover:bg-white rounded-xl transition-all shadow-sm"><Settings size={18} /></button>
             </div>
          </div>
        </header>

        <div className="p-4 md:p-10 relative">
          {activeView === 'dashboard' && <Dashboard data={data} currentStation={currentStation} />}
          {activeView === 'inventory' && <Inventory data={data} setData={setData} currentStation={currentStation} />}
          {activeView === 'sales' && <Sales data={data} setData={setData} currentStation={currentStation} />}
          {activeView === 'accounts' && <Accounts data={data} setData={setData} />}
          {activeView === 'purchases' && <Purchases data={data} setData={setData} currentStation={currentStation} />}
          {activeView === 'stations' && <Stations data={data} setData={setData} />}
          {activeView === 'users' && <UsersManagement data={data} setData={setData} currentStation={currentStation} />}
          {activeView === 'profile' && <Profile />}
          {activeView === 'transfers' && <Transfers data={data} setData={setData} currentStation={currentStation} />}
          {activeView === 'reports' && <Reports data={data} />}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 md:gap-4 px-4 md:px-5 py-3 md:py-4 rounded-xl md:rounded-2xl text-xs md:text-sm font-black transition-all group relative ${
      active ? 'theme-bg text-white shadow-2xl translate-x-1' : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
    }`}
  >
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 20 }) : icon}
    <span className="flex-1 text-left">{label}</span>
    {active && <ChevronRight size={14} className="text-white opacity-60 hidden md:block" />}
  </button>
);

const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
