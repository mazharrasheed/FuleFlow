
import React, { useState } from 'react';
import { AppData, Account, AccountType, Transaction } from '../types';
import { Users, Phone, DollarSign, Plus, ArrowUpRight, ArrowDownLeft, X, Wallet, CheckCircle2, ArrowRightLeft, Edit2, Trash2 } from 'lucide-react';

interface AccountsProps {
  data: AppData;
  setData: React.Dispatch<React.SetStateAction<AppData>>;
}

const Accounts: React.FC<AccountsProps> = ({ data, setData }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [settleAccount, setSettleAccount] = useState<Account | null>(null);
  const [settleAmount, setSettleAmount] = useState<number>(0);
  
  const [newAcc, setNewAcc] = useState<Partial<Account>>({ name: '', type: 'Customer', phone: '', balance: 0 });
  const [activeTab, setActiveTab] = useState<AccountType>('Customer');

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAcc.name) return;

    if (editingAccount) {
      setData(prev => ({
        ...prev,
        accounts: prev.accounts.map(a => a.id === editingAccount.id ? { ...a, ...newAcc } as Account : a)
      }));
      setEditingAccount(null);
    } else {
      const acc: Account = {
        id: 'acc-' + Date.now().toString(),
        name: newAcc.name,
        type: newAcc.type as AccountType,
        phone: newAcc.phone,
        balance: Number(newAcc.balance || 0),
      };
      setData(prev => ({ ...prev, accounts: [...prev.accounts, acc] }));
    }
    
    setShowForm(false);
    setNewAcc({ name: '', type: 'Customer', phone: '', balance: 0 });
  };

  const deleteAccount = (id: string) => {
    const acc = data.accounts.find(a => a.id === id);
    if (!acc) return;

    const confirmMsg = acc.balance !== 0 
      ? `WARNING: This identity has a balance of Rs. ${acc.balance}. Delete and purge ledger history?`
      : 'Remove this identity from the system?';

    if (window.confirm(confirmMsg)) {
      setData(prev => ({
        ...prev,
        accounts: prev.accounts.filter(a => a.id !== id),
        ledger: prev.ledger.filter(l => l.accountId !== id)
      }));
    }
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
        description: isCustomer ? `Cash Settlement Received` : `Cash Settlement Paid`,
        source: 'Manual'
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

  const startEdit = (acc: Account) => {
    setEditingAccount(acc);
    setNewAcc(acc);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredAccounts = data.accounts.filter(a => a.type === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 no-print">
        <div className="flex bg-slate-200 p-1 rounded-xl shadow-inner w-full sm:w-auto">
          <button 
            onClick={() => setActiveTab('Customer')}
            className={`flex-1 sm:flex-none px-6 py-3 rounded-lg text-sm font-black transition ${activeTab === 'Customer' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>
            Customers
          </button>
          <button 
            onClick={() => setActiveTab('Supplier')}
            className={`flex-1 sm:flex-none px-6 py-3 rounded-lg text-sm font-black transition ${activeTab === 'Supplier' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}>
            Suppliers
          </button>
        </div>
        <button 
          onClick={() => { setShowForm(!showForm); setEditingAccount(null); setNewAcc({ name: '', type: activeTab, phone: '', balance: 0 }); }}
          className="w-full sm:w-auto bg-indigo-600 text-white px-8 py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-3 hover:bg-indigo-700 shadow-xl"
        >
          <Plus size={20} /> Register {activeTab}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddAccount} className="bg-white p-6 md:p-10 rounded-[2.5rem] border-2 border-indigo-400 shadow-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end animate-in slide-in-from-top no-print">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Entity Name</label>
            <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.name} onChange={e => setNewAcc({...newAcc, name: e.target.value})} placeholder="Full Name" />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Entity Type</label>
            <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.type} onChange={e => setNewAcc({...newAcc, type: e.target.value as AccountType})}>
              <option value="Customer">Customer</option>
              <option value="Supplier">Supplier</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1 px-1">Mobile Interface</label>
            <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" value={newAcc.phone} onChange={e => setNewAcc({...newAcc, phone: e.target.value})} placeholder="+92 ..." />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest">Cancel</button>
            <button type="submit" className="flex-2 py-4 bg-indigo-600 text-white px-8 rounded-2xl font-black text-xs uppercase shadow-lg tracking-widest">
              {editingAccount ? 'Update' : 'Register'}
            </button>
          </div>
        </form>
      )}

      {settleAccount && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-6 no-print">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 md:p-10 space-y-6 animate-in zoom-in">
             <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                  <Wallet className="text-indigo-600" /> Account Settlement
                </h3>
                <button onClick={() => setSettleAccount(null)} className="p-3 bg-slate-100 rounded-full text-slate-500">
                  <X size={20} />
                </button>
             </div>

             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Account</p>
                <p className="text-xl font-black text-slate-800">{settleAccount.name}</p>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-500 uppercase">Ledger Balance:</span>
                  <span className={`text-xl font-black ${settleAccount.balance >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    Rs. {Math.abs(settleAccount.balance).toLocaleString()}
                  </span>
                </div>
             </div>

             <form onSubmit={handleSettle} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block text-center">Payment Amount (Rs.)</label>
                  <input required autoFocus type="number" step="0.01" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-3xl outline-none font-black text-3xl text-indigo-600 text-center"
                    value={settleAmount} onChange={e => setSettleAmount(Number(e.target.value))} />
                </div>
                
                <button type="submit" className="w-full py-5 fuel-gradient text-white rounded-2xl font-black text-lg shadow-xl uppercase tracking-widest">
                  Confirm Transaction
                </button>
             </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {filteredAccounts.map(acc => (
          <div key={acc.id} className={`bg-white p-6 md:p-8 rounded-[2.5rem] border-2 shadow-sm hover:shadow-xl transition-all relative overflow-hidden ${editingAccount?.id === acc.id ? 'border-indigo-500 ring-2 ring-indigo-50' : 'border-slate-50'}`}>
            <div className="flex justify-between items-start mb-6">
              <div className="p-4 bg-slate-50 rounded-2xl text-slate-700">
                <Users size={28} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(acc)} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors" title="Edit Identity">
                  <Edit2 size={20} />
                </button>
                <button onClick={() => deleteAccount(acc.id)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors" title="Purge Identity">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
            
            <h3 className="text-2xl font-black text-slate-800 mb-1">{acc.name}</h3>
            <p className={`text-[10px] font-black uppercase tracking-[0.15em] mb-6 inline-block px-4 py-1.5 rounded-full ${acc.balance > 0 ? 'bg-red-50 text-red-600' : acc.balance < 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
               {acc.balance > 0 ? (acc.type === 'Customer' ? 'Unpaid Balance' : 'Station Liability') : 
                acc.balance < 0 ? (acc.type === 'Customer' ? 'Advance Credit' : 'Supplier Credit') : 'Account Settled'}
            </p>
            
            <div className="pt-8 border-t border-slate-50 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Balance</p>
                <p className={`text-2xl md:text-3xl font-black tracking-tighter ${acc.balance > 0 ? 'text-red-600' : acc.balance < 0 ? 'text-emerald-600' : 'text-slate-200'}`}>
                  Rs. {Math.abs(acc.balance).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => { setSettleAccount(acc); setSettleAmount(Math.abs(acc.balance)); }}
                className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg flex items-center gap-2 font-black text-[10px] uppercase tracking-widest no-print"
              >
                <ArrowRightLeft size={16} /> Settle
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Accounts;
