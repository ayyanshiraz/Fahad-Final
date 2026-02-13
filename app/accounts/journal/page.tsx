"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { BookOpen, Save, Search, Trash2 } from "lucide-react";

export default function JournalPage() {
  const { journal, addJournal } = useShop();
  // Form state fields aligned with ShopContext logic
  const [form, setForm] = useState({ debit: "", credit: "", amount: 0, note: "" });

  const handleAdd = () => {
    if (!form.amount || !form.debit || !form.credit) {
      alert("Please fill all required fields");
      return;
    }

    // ERROR FIX 1: Passing 4 separate arguments as defined in ShopContext
    addJournal(
      form.debit, 
      form.credit, 
      form.amount, 
      form.note
    );

    // Reset Form
    setForm({ debit: "", credit: "", amount: 0, note: "" });
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-black uppercase mb-10 flex items-center gap-3">
          <BookOpen className="text-indigo-600" /> Journal Voucher
        </h1>

        {/* INPUT SECTION */}
        <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl mb-12 border-4 border-indigo-500/20">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Debit Account</label>
                <input 
                  placeholder="e.g. Cash or Bank" 
                  className="w-full bg-slate-800 p-4 rounded-2xl border border-slate-700 outline-none focus:border-indigo-500 font-bold" 
                  value={form.debit} 
                  onChange={e => setForm({...form, debit: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Credit Account</label>
                <input 
                  placeholder="e.g. Sales or Revenue" 
                  className="w-full bg-slate-800 p-4 rounded-2xl border border-slate-700 outline-none focus:border-indigo-500 font-bold" 
                  value={form.credit} 
                  onChange={e => setForm({...form, credit: e.target.value})} 
                />
              </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              <div className="space-y-2 md:col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Voucher Amount</label>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  className="w-full bg-slate-800 p-4 rounded-2xl border border-slate-700 font-black text-indigo-400 text-lg outline-none" 
                  value={form.amount || ""} 
                  onChange={e => setForm({...form, amount: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-2 md:col-span-1">
                <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Narration / Note</label>
                <input 
                  placeholder="Description of entry" 
                  className="w-full bg-slate-800 p-4 rounded-2xl border border-slate-700 font-bold text-sm outline-none" 
                  value={form.note} 
                  onChange={e => setForm({...form, note: e.target.value})} 
                />
              </div>
              <button 
                onClick={handleAdd} 
                className="bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
              >
                Post Journal Entry
              </button>
           </div>
        </div>

        {/* LIST SECTION */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-6 mb-2">
             <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Recent Postings</h3>
             <p className="text-[10px] font-bold text-slate-400">{journal.length} Entries Found</p>
          </div>
          
          {journal.map(jv => (
            <div key={jv.id} className="bg-white p-6 rounded-3xl border flex justify-between items-center shadow-sm border-b-4 border-b-indigo-500 group hover:shadow-md transition-all">
               <div className="flex gap-12">
                  {/* ERROR FIX 2: Using jv.debit and jv.credit as defined in JournalEntry type */}
                  <div>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Debit Account</p>
                    <p className="font-black text-slate-800 uppercase">{jv.debit}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Credit Account</p>
                    <p className="font-black text-slate-800 uppercase">{jv.credit}</p>
                  </div>
                  <div className="hidden lg:block border-l pl-8">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Note</p>
                    <p className="text-xs font-bold text-slate-500 italic">{jv.note || "No details provided"}</p>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-xl font-black text-indigo-600">PKR {jv.amount.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{jv.date} | {jv.id}</p>
               </div>
            </div>
          ))}
          
          {journal.length === 0 && (
            <div className="bg-white p-20 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-center">
               <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-xs">Ledger Is Empty</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}