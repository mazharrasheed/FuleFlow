
import React, { useState } from 'react';
import { AppData, Account, AccountType, Transaction } from '../types';
import { Users, Phone, DollarSign, Plus, ArrowUpRight, ArrowDownLeft, X, Wallet, CheckCircle2, ArrowRightLeft } from 'lucide-react';

interface AccountsProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const Accounts: React.FC<AccountsProps> = ({ data, setData }) => {
  const [showForm, setShowForm] = useState(false);
  const [settleAccount, setSettleAccount] = useState<Account | null>(null);
  const [settleAmount, setSettleAmount] = useState<number>(0);
  
  const [newAcc, setNewAcc] = useState<Partial<Account>>({ name: '', type: 'Customer', phone: '', balance: 0 });
  const [activeTab, setActiveTab] = useState<AccountType>('Customer');

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAcc.name) return;
    const acc: Account = {
      id: Date.now().toString(),
      name: newAcc.name,
      type: newAcc.type as AccountType,
      phone: newAcc.phone,
      balance: Number(newAcc.balance || 0),
    };
    setData(prev => ({ ...prev, accounts: [...prev.accounts, acc] }));
    setShowForm(false);
    setNewAcc({ name: '', type: 'Customer', phone: '', balance: 0 });
  };

  const handleSettle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleAccount || settleAmount <= 0) return;

    setData(prev => {
      const isCustomer = settleAccount.type === 'Customer';
      
      const updatedAccounts = prev.accounts.map(a => 
        a.id === settleAccount.id 
          ? { ...a, balance: isCustomer ? a.balance - settleAmount : a.balance + settleAmount } 
          : a
      );

      const newTransaction: Transaction = {
        id: 'tx-' + Date.now().toString(),
        date: new Date().toISOString(),
        accountId: settleAccount.id,
        amount: settleAmount,
        type: isCustomer ? 'Credit' : 'Debit',
        description: isCustomer ? `Cash Received: Balance Settlement` : `Cash Paid: Account Settlement`,
        source: 'Manual' // Tagging as a manual cash movement
      };

      return {
        ...prev,
        accounts: updatedAccounts,
        ledger: [newTransaction, ...prev.ledger]
      };
    });

    setSettleAccount(null);
    setSettleAmount(0);
  };

  const filteredAccounts = data.accounts.filter(a => a.type === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <div className="flex bg-slate-200 p-1 rounded-xl shadow-inner">
          <button 
            onClick={() => setActiveTab('Customer')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'Customer' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>
            Customers
          </button>
          <button 
            onClick={() => setActiveTab('Supplier')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'Supplier' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>
            Suppliers
          </button>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl text-sm font-black flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100"
        >
          <Plus size={18} /> New Account
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddAccount} className="bg-white p-8 rounded-[2.5rem] border-2 border-indigo-50 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6 items-end animate-in slide-in-from-top no-print">
          <div className="md:col-span-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Account Name</label>
            <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.name} onChange={e => setNewAcc({...newAcc, name: e.target.value})} placeholder="Full Identity Name" />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Account Type</label>
            <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.type} onChange={e => setNewAcc({...newAcc, type: e.target.value as AccountType})}>
              <option value="Customer">Customer</option>
              <option value="Supplier">Supplier</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Mobile Interface</label>
            <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.phone} onChange={e => setNewAcc({...newAcc, phone: e.target.value})} placeholder="+92 ..." />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest">Cancel</button>
            <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white px-8 rounded-2xl font-black shadow-lg">Activate</button>
          </div>
        </form>
      )}

      {settleAccount && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 no-print">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-10 space-y-8 animate-in zoom-in">
             <div className="flex justify-between items-center">
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <Wallet className="text-indigo-600" /> Settle Transaction
                </h3>
                <button onClick={() => setSettleAccount(null)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                  <X size={24} />
                </button>
             </div>

             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Subject Entity</p>
                <p className="text-xl font-black text-slate-800">{settleAccount.name}</p>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-xs font-bold text-slate-500">Current Balance:</span>
                  <span className={`text-lg font-black ${settleAccount.balance >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    Rs. {Math.abs(settleAccount.balance).toLocaleString()}
                  </span>
                </div>
             </div>

             <form onSubmit={handleSettle} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block px-1">
                    {settleAccount.type === 'Customer' ? 'Cash Received (Rs.)' : 'Cash Paid (Rs.)'}
                  </label>
                  <input required autoFocus type="number" step="0.01" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-black text-3xl text-indigo-600 text-center"
                    value={settleAmount} onChange={e => setSettleAmount(Number(e.target.value))} />
                </div>
                
                <button type="submit" className="w-full py-5 fuel-gradient text-white rounded-[2rem] font-black text-lg shadow-xl shadow-indigo-100 hover:scale-[1.02] transition-all">
                  Commit Financial Record
                </button>
             </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredAccounts.map(acc => (
          <div key={acc.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                <Users size={24} />
              </div>
              <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${acc.balance > 0 ? 'bg-red-50 text-red-600' : acc.balance < 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                {acc.balance > 0 ? (acc.type === 'Customer' ? 'Owed to us' : 'Our Debt') : 
                 acc.balance < 0 ? (acc.type === 'Customer' ? 'Advance' : 'Supplier Credit') : 'Settled'}
              </div>
            </div>
            
            <h3 className="text-xl font-black text-slate-800 mb-1">{acc.name}</h3>
            {acc.phone && <p className="text-sm text-slate-400 flex items-center gap-1.5 mb-6 font-medium"><Phone size={14} className="text-indigo-400" /> {acc.phone}</p>}
            
            <div className="pt-6 border-t border-slate-50 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ledger Balance</p>
                <p className={`text-2xl font-black tracking-tight ${acc.balance > 0 ? 'text-red-600' : acc.balance < 0 ? 'text-emerald-600' : 'text-slate-300'}`}>
                  Rs. {Math.abs(acc.balance).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => { setSettleAccount(acc); setSettleAmount(Math.abs(acc.balance)); }}
                className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center gap-2 font-black text-xs uppercase tracking-widest no-print"
              >
                <ArrowRightLeft size={16} /> Settle
              </button>
            </div>
          </div>
        ))}
        {filteredAccounts.length === 0 && (
          <div className="col-span-full py-20 text-center">
             <CheckCircle2 className="mx-auto text-slate-100 mb-4" size={64} />
             <p className="text-xl font-black text-slate-200 uppercase tracking-widest">No matching accounts in current node.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Accounts;
