"use client";
import React, { useState, useMemo } from 'react';
import Sidebar from '../../../components/Sidebar';
import { useShop } from '../../../context/ShopContext';
import { 
  TrendingUp, TrendingDown, Wallet, Tag, 
  Download, Printer, Filter, Calendar 
} from 'lucide-react';

export default function ProfitLossReport() {
  const { invoices, returns, expenses } = useShop();

  // 1. DATE RANGE STATE
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  // 2. REPORT CALCULATION LOGIC
  const reportData = useMemo(() => {
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);

    const isWithinRange = (dateStr: string) => {
      const d = new Date(dateStr);
      return d >= start && d <= end;
    };

    const filteredInvoices = invoices.filter(inv => isWithinRange(inv.date));
    const filteredReturns = returns.filter(ret => isWithinRange(ret.date));
    const filteredExpenses = expenses.filter(exp => isWithinRange(exp.date));

    const totalSales = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalReturns = filteredReturns.reduce((sum, ret) => sum + ret.amount, 0);
    const netRevenue = totalSales - totalReturns;

    const totalDiscount = filteredInvoices.reduce((sum, inv) => sum + (inv.discount || 0), 0);
    const grossProfit = (netRevenue * 0.10); // 10% fixed margin logic
    const totalExpAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const netProfit = grossProfit - totalDiscount - totalExpAmount;

    return { totalSales, totalReturns, netRevenue, totalDiscount, totalExpAmount, grossProfit, netProfit };
  }, [dateRange, invoices, returns, expenses]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex">
      <Sidebar isOpen={false} onClose={() => {}} />

      <div className="flex-1 p-8">
        {/* HEADER & FILTERS */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter">Profit & Loss Report</h1>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              Financial Summary for Fahad Traders
            </p>
          </div>

          <div className="flex flex-wrap gap-4 bg-white p-4 rounded-[2rem] shadow-sm border border-slate-200">
            <div className="flex items-center gap-2">
               <Calendar size={16} className="text-indigo-500" />
               <input type="date" className="bg-slate-50 border-none outline-none font-bold text-xs p-2 rounded-xl" value={dateRange.start} onChange={(e)=>setDateRange({...dateRange, start: e.target.value})} />
            </div>
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-black text-slate-300 uppercase">To</span>
               <input type="date" className="bg-slate-50 border-none outline-none font-bold text-xs p-2 rounded-xl" value={dateRange.end} onChange={(e)=>setDateRange({...dateRange, end: e.target.value})} />
            </div>
            <button onClick={() => window.print()} className="bg-slate-900 text-white p-3 rounded-full hover:bg-slate-800 transition-all">
              <Printer size={18} />
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
           <div className="bg-white p-6 rounded-[2rem] border-b-8 border-indigo-500 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Net Revenue</p>
              <h3 className="text-2xl font-black text-indigo-600">PKR {reportData.netRevenue.toLocaleString()}</h3>
           </div>
           <div className="bg-white p-6 rounded-[2rem] border-b-8 border-rose-500 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Total Expenses</p>
              <h3 className="text-2xl font-black text-rose-600">PKR {reportData.totalExpAmount.toLocaleString()}</h3>
           </div>
           <div className="bg-white p-6 rounded-[2rem] border-b-8 border-orange-500 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Total Discounts</p>
              <h3 className="text-2xl font-black text-orange-600">PKR {reportData.totalDiscount.toLocaleString()}</h3>
           </div>
           <div className={`p-6 rounded-[2rem] border-b-8 shadow-sm ${reportData.netProfit >= 0 ? "border-emerald-500 bg-white" : "border-red-600 bg-red-50"}`}>
              <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Net Profit / Loss</p>
              <h3 className={`text-2xl font-black ${reportData.netProfit >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                PKR {reportData.netProfit.toLocaleString()}
              </h3>
           </div>
        </div>

        {/* DETAILED BREAKDOWN TABLE */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden print:shadow-none print:border-black">
          <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-black uppercase text-sm tracking-widest text-slate-600">Detailed Financial Breakdown</h3>
            <span className="bg-indigo-100 text-indigo-700 px-4 py-1 rounded-full text-[10px] font-black uppercase">Report Mode</span>
          </div>
          <div className="p-8 space-y-6">
             <div className="flex justify-between items-center py-4 border-b border-dashed">
                <div className="flex items-center gap-4">
                   <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600"><TrendingUp size={20}/></div>
                   <span className="font-bold text-slate-700">Gross Sales Revenue</span>
                </div>
                <span className="font-black text-lg text-slate-900">PKR {reportData.totalSales.toLocaleString()}</span>
             </div>

             <div className="flex justify-between items-center py-4 border-b border-dashed">
                <div className="flex items-center gap-4">
                   <div className="bg-rose-50 p-3 rounded-2xl text-rose-600"><TrendingDown size={20}/></div>
                   <span className="font-bold text-slate-700">Sales Returns (Reversal)</span>
                </div>
                <span className="font-black text-lg text-rose-600">- PKR {reportData.totalReturns.toLocaleString()}</span>
             </div>

             <div className="flex justify-between items-center py-4 border-b border-dashed">
                <div className="flex items-center gap-4">
                   <div className="bg-orange-50 p-3 rounded-2xl text-orange-600"><Tag size={20}/></div>
                   <span className="font-bold text-slate-700">Total Discounts Given</span>
                </div>
                <span className="font-black text-lg text-orange-600">- PKR {reportData.totalDiscount.toLocaleString()}</span>
             </div>

             <div className="flex justify-between items-center py-4 border-b border-dashed">
                <div className="flex items-center gap-4">
                   <div className="bg-slate-50 p-3 rounded-2xl text-slate-600"><Wallet size={20}/></div>
                   <span className="font-bold text-slate-700">Business Operating Expenses</span>
                </div>
                <span className="font-black text-lg text-slate-900">- PKR {reportData.totalExpAmount.toLocaleString()}</span>
             </div>

             <div className={`mt-8 p-8 rounded-[2rem] flex justify-between items-center ${reportData.netProfit >= 0 ? "bg-emerald-900 text-white" : "bg-red-900 text-white"}`}>
                <div>
                   <h2 className="text-3xl font-black uppercase tracking-tighter">Final Net Result</h2>
                   <p className="text-[10px] font-bold uppercase opacity-60 tracking-[0.2em]">After All Deductions</p>
                </div>
                <div className="text-right">
                   <p className="text-4xl font-black">PKR {reportData.netProfit.toLocaleString()}</p>
                   <p className="text-[10px] font-black uppercase mt-2">{reportData.netProfit >= 0 ? "Net Profit Realized" : "Operational Loss"}</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; padding: 0; margin: 0; }
          .sidebar, button, input { display: none !important; }
          .flex-1 { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}