"use client";
import React, { useState, useMemo } from 'react';
import Sidebar from '../../../components/Sidebar';
import { useShop } from '../../../context/ShopContext';
import { Printer, Calendar, Search } from 'lucide-react';

export default function CustomerLedger() {
  const { invoices } = useShop();
  
  // Date Range State
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const [searchTerm, setSearchTerm] = useState("");

  // --- LEDGER CALCULATION LOGIC ---
  const ledgerData = useMemo(() => {
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);

    // 1. Get Unique Customers
    const uniqueCustomers = Array.from(new Set(invoices.map(inv => inv.customer)));

    // 2. Calculate Balances for each customer
    const report = uniqueCustomers.map((customer, index) => {
      // Data Filters
      const customerInvoices = invoices.filter(inv => inv.customer === customer);
      
      // Opening Balance: Start Date se pehle ki transactions aur Previous Balance
      // (Note: Since we track PrevBal on invoice, we take the oldest invoice's prevBal as base)
      const previousInvoices = customerInvoices.filter(inv => new Date(inv.date) < startDate);
      const currentInvoices = customerInvoices.filter(inv => {
         const d = new Date(inv.date);
         return d >= startDate && d <= endDate;
      });

      // Simple Logic for Opening Balance (Can be advanced later)
      // Agar purani invoices hain to unka closing balance, warna pehli invoice ka prevBalance
      let openingBal = 0;
      if (customerInvoices.length > 0) {
         // Find the very first invoice ever recorded for this customer
         const firstInv = customerInvoices[customerInvoices.length - 1]; 
         openingBal = firstInv.prevBalance || 0;

         // Add amounts of transactions BEFORE the start date
         const historicSales = previousInvoices.reduce((sum, inv) => sum + inv.amount, 0);
         const historicPayments = previousInvoices.reduce((sum, inv) => sum + (inv.amount), 0); // Assuming Paid = Amount for now if status is Paid
         
         // Adjust Opening based on historic movement (Simplified for now)
         // For precise opening, we usually need a separate Ledger Entry system.
         // Here we assume Opening Balance is static from the Customer Profile.
      }

      // Current Range Calculations
      const invoicedAmount = currentInvoices.reduce((sum, inv) => sum + inv.amount, 0);
      
      // Paid Amount: Assuming full payment if status is 'Paid' (You can adjust this logic)
      const paidAmount = currentInvoices.reduce((sum, inv) => 
        inv.status === "Paid" ? sum + inv.amount : sum + 0
      , 0);

      const closingBalance = openingBal + invoicedAmount - paidAmount;

      return {
        sr: index + 1,
        customer,
        openingBal,
        invoicedAmount,
        paidAmount,
        closingBalance
      };
    });

    return report.filter(r => r.customer.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [invoices, dateRange, searchTerm]);

  // Totals for Footer
  const totals = ledgerData.reduce((acc, curr) => ({
    opening: acc.opening + curr.openingBal,
    invoiced: acc.invoiced + curr.invoicedAmount,
    paid: acc.paid + curr.paidAmount,
    closing: acc.closing + curr.closingBalance
  }), { opening: 0, invoiced: 0, paid: 0, closing: 0 });

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex">
      <Sidebar isOpen={false} onClose={() => {}} />

      <div className="flex-1 p-8">
        {/* CONTROLS (Hide on Print) */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 print:hidden">
           <h1 className="text-3xl font-black uppercase text-slate-900">Customer Ledger</h1>
           
           <div className="flex flex-wrap gap-4 bg-white p-3 rounded-2xl shadow-sm border">
             <div className="flex items-center gap-2 border px-3 py-2 rounded-xl">
               <span className="text-xs font-bold text-slate-400">From</span>
               <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} className="outline-none text-sm font-bold" />
             </div>
             <div className="flex items-center gap-2 border px-3 py-2 rounded-xl">
               <span className="text-xs font-bold text-slate-400">To</span>
               <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} className="outline-none text-sm font-bold" />
             </div>
             <div className="flex items-center gap-2 border px-3 py-2 rounded-xl bg-slate-50">
                <Search size={16} className="text-slate-400"/>
                <input placeholder="Search Customer..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-transparent outline-none text-sm font-bold w-32" />
             </div>
             <button onClick={() => window.print()} className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold uppercase text-xs flex items-center gap-2 hover:bg-slate-800">
               <Printer size={16} /> Print Report
             </button>
           </div>
        </div>

        {/* REPORT SHEET (Matches the Image) */}
        <div className="bg-white p-8 shadow-2xl print:shadow-none print:w-full max-w-5xl mx-auto min-h-[800px]">
           {/* HEADER */}
           <div className="text-center mb-6 border-b-2 border-slate-800 pb-4">
              <h1 className="text-4xl font-black uppercase tracking-widest text-slate-900 mb-1">Fahad Traders</h1>
              <p className="text-lg font-bold text-slate-500 uppercase tracking-widest">Customer Ledger Summary</p>
              <p className="text-sm font-bold mt-2">
                 {new Date(dateRange.start).toDateString()} - {new Date(dateRange.end).toDateString()}
              </p>
           </div>

           {/* TABLE */}
           <div className="overflow-x-auto">
             <table className="w-full border-collapse border border-slate-300 text-sm">
               <thead className="bg-slate-200 print:bg-slate-200">
                 <tr>
                   <th className="border border-slate-400 p-2 text-center w-12 font-black">Sr.</th>
                   <th className="border border-slate-400 p-2 text-left font-black">Customer</th>
                   <th className="border border-slate-400 p-2 text-right font-black">Opening Balance</th>
                   <th className="border border-slate-400 p-2 text-right font-black">Invoiced Amount</th>
                   <th className="border border-slate-400 p-2 text-right font-black">Paid Amount</th>
                   <th className="border border-slate-400 p-2 text-right font-black bg-slate-100">Closing Balance</th>
                 </tr>
               </thead>
               <tbody>
                 {ledgerData.map((row) => (
                   <tr key={row.sr} className="hover:bg-slate-50">
                     <td className="border border-slate-300 p-2 text-center font-bold">{row.sr}</td>
                     <td className="border border-slate-300 p-2 font-bold uppercase">{row.customer}</td>
                     <td className="border border-slate-300 p-2 text-right">{row.openingBal.toLocaleString()}</td>
                     <td className="border border-slate-300 p-2 text-right font-bold text-indigo-700">{row.invoicedAmount.toLocaleString()}</td>
                     <td className="border border-slate-300 p-2 text-right font-bold text-emerald-700">{row.paidAmount.toLocaleString()}</td>
                     <td className="border border-slate-300 p-2 text-right font-black bg-slate-50">{row.closingBalance.toLocaleString()}</td>
                   </tr>
                 ))}
               </tbody>
               {/* FOOTER TOTALS */}
               <tfoot className="bg-slate-800 text-white print:bg-slate-800 print:text-white">
                 <tr>
                   <td colSpan={2} className="border border-slate-800 p-3 text-center font-black uppercase tracking-widest">Total</td>
                   <td className="border border-slate-800 p-3 text-right font-black">{totals.opening.toLocaleString()}</td>
                   <td className="border border-slate-800 p-3 text-right font-black">{totals.invoiced.toLocaleString()}</td>
                   <td className="border border-slate-800 p-3 text-right font-black">{totals.paid.toLocaleString()}</td>
                   <td className="border border-slate-800 p-3 text-right font-black">{totals.closing.toLocaleString()}</td>
                 </tr>
               </tfoot>
             </table>
           </div>

           {/* FOOTER NOTE */}
           <div className="mt-12 pt-4 border-t border-slate-300 flex justify-between items-end">
              <div className="text-xs font-bold text-slate-400">Generated by Fahad Traders POS System</div>
              <div className="text-center w-40 border-t border-black pt-1 font-bold">Authorized Signature</div>
           </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { background: white; margin: 0; padding: 0; }
          .sidebar, button, input, .no-print { display: none !important; }
          .flex-1 { padding: 0 !important; }
          .shadow-2xl { box-shadow: none !important; }
          /* Ensure background colors print */
          table { -webkit-print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}