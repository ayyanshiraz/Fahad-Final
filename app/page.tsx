"use client";
import React, { useState, useMemo } from 'react';
import { CircleDollarSign, Scale, TrendingUp, ShoppingCart, Users, Tag, ArrowLeft, Menu, UserCircle, Calendar, Plus } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import InvoiceModal from '../components/InvoiceModal';
import { useShop } from '../context/ShopContext'; 

const chartData = [ 
  { time: '10 AM', sales: 4000 }, 
  { time: '11 AM', sales: 3000 }, 
  { time: '12 PM', sales: 2000 }, 
  { time: '1 PM', sales: 2780 }, 
  { time: '2 PM', sales: 1890 }, 
  { time: '3 PM', sales: 2390 }, 
  { time: '4 PM', sales: 3490 } 
];

export default function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // ✅ UPDATED: Extract 'customers' from context
  const { invoices, returns, addTransaction, customers } = useShop(); 
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // ✅ UPDATED LOGIC: Count Registered Customers
  const totalClients = useMemo(() => {
    // Agar customers add kiye hue hain to unhein count karo
    if (customers.length > 0) return customers.length;
    
    // Fallback: Agar registered nahi hain to purani logic (Invoices se count karo)
    const uniqueNames = new Set(invoices.map(inv => inv.customer));
    return uniqueNames.size;
  }, [invoices, customers]);

  const dailyStats = useMemo(() => {
    const targetDate = new Date(selectedDate).toLocaleDateString();

    const dailyInvoices = invoices.filter(inv => inv.date === targetDate);
    const dailyReturns = returns.filter(ret => ret.date === targetDate);

    const revenue = dailyInvoices.reduce((sum, inv) => sum + inv.amount, 0) - 
                    dailyReturns.reduce((sum, ret) => sum + ret.amount, 0);

    const dailyDiscount = dailyInvoices.reduce((sum, inv) => sum + (inv.discount || 0), 0);
    const profit = (revenue * 0.10) - dailyDiscount; 
    const orders = dailyInvoices.length;

    return { revenue, profit, orders, dailyDiscount };
  }, [selectedDate, invoices, returns]);

  const handleInvoiceSave = (amount: number, type: any, party: string, rows: any[], discount: number, phone: string, prevBal: number) => {
    addTransaction(amount, type, party, rows, discount, phone, prevBal);
    setIsInvoiceOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <InvoiceModal 
        isOpen={isInvoiceOpen} 
        onClose={() => setIsInvoiceOpen(false)} 
        onSave={handleInvoiceSave} 
        mode="add"
      />

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-slate-900 text-white p-4 sticky top-0 z-30 shadow-lg">
           <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center w-full gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <button onClick={() => setIsSidebarOpen(true)} className="bg-indigo-600 p-2 rounded-lg active:scale-95 transition-all"><Menu size={24}/></button>
                <h1 className="text-xl font-black uppercase tracking-widest text-white">Fahad Traders</h1>
              </div>

              <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
                 <div className="p-2 text-indigo-400"><Calendar size={18} /></div>
                 <input 
                   type="date" 
                   className="bg-transparent text-white font-bold text-sm outline-none cursor-pointer invert" 
                   value={selectedDate} 
                   onChange={(e) => setSelectedDate(e.target.value)}
                 />
              </div>

              <div className="flex items-center gap-4">
                <button onClick={() => setIsInvoiceOpen(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg active:scale-95 text-sm uppercase transition-all">
                    <Plus size={18} strokeWidth={3} /> <span>Quick Invoice</span>
                </button>
                <div className="relative hidden md:block">
                   <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 hover:bg-slate-800 p-2 rounded-xl transition-all">
                      <div className="text-right"><p className="text-sm font-bold text-white">Admin</p></div>
                      <UserCircle size={40} className="text-indigo-500" />
                   </button>
                </div>
              </div>
           </div>
        </header>

        <main className="p-6 space-y-8 max-w-7xl mx-auto w-full">
          {/* TOP STATS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex items-center gap-6 border border-slate-200">
              <div className="bg-indigo-100 p-4 rounded-full text-indigo-600"><CircleDollarSign size={32} /></div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">PKR {dailyStats.revenue.toLocaleString()}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Daily Revenue</p>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex items-center gap-6 border border-slate-200">
              <div className="bg-emerald-100 p-4 rounded-full text-emerald-600"><Scale size={32} /></div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">10 %</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Profit Margin</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex items-center gap-6 border border-slate-200">
              <div className="bg-blue-100 p-4 rounded-full text-blue-600"><TrendingUp size={32} /></div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">PKR {dailyStats.profit.toLocaleString()}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Daily Profit</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex gap-4 items-center border border-slate-200">
                <div className="bg-cyan-100 p-3 rounded-full text-cyan-600"><ShoppingCart size={24}/></div>
                <div><h3 className="text-xl font-black">{dailyStats.orders}</h3><p className="text-[10px] font-bold text-slate-400 uppercase">Daily Sales</p></div>
             </div>

             {/* CLIENTS CARD */}
             <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex gap-4 items-center border border-slate-200">
                <div className="bg-purple-100 p-3 rounded-full text-purple-600"><Users size={24}/></div>
                <div><h3 className="text-xl font-black">{totalClients}</h3><p className="text-[10px] font-bold text-slate-400 uppercase">Total Clients</p></div>
             </div>

             <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex gap-4 items-center border border-slate-200">
                <div className="bg-rose-100 p-3 rounded-full text-rose-600"><Tag size={24}/></div>
                <div>
                   <h3 className="text-xl font-black text-rose-600">PKR {dailyStats.dailyDiscount.toLocaleString()}</h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase">Daily Discount</p>
                </div>
             </div>

              <div className="bg-white p-6 rounded-[1.5rem] shadow-sm flex gap-4 items-center border border-slate-200">
                <div className="bg-slate-100 p-3 rounded-full text-slate-600"><ArrowLeft size={24}/></div>
                <div><h3 className="text-lg font-black uppercase tracking-tighter text-slate-800">Market</h3><p className="text-[10px] font-bold text-slate-400 uppercase">Pending Dues</p></div>
             </div>
          </div>

           <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200">
             <div className="flex justify-between mb-8">
                <h3 className="text-xl font-black uppercase text-slate-800 tracking-tighter">Live Sales Trends</h3>
             </div>
             <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                  <Area type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}