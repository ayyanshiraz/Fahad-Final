"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { UserPlus, ArrowUpRight, Trash2, Search, Clock } from "lucide-react";

export default function PayablePage() {
  // Global Store se zaroori functions nikale
  const { payables, addAccountEntry, deleteAccountEntry } = useShop();
  const [searchTerm, setSearchTerm] = useState("");

  // Form state fields aligned with updated Context logic
  const [form, setForm] = useState({ party: "", amount: 0, description: "" });

  const handleAdd = () => {
    // Validation
    if (!form.party || !form.amount) {
      alert("Please enter supplier name and amount");
      return;
    }

    // ERROR FIX: Passing 4 separate arguments as defined in ShopContext
    // addAccountEntry(amount, party, description, listType)
    addAccountEntry(
      form.amount,
      form.party,
      form.description,
      "Payable" // listType matched with Context types
    );

    // Form reset
    setForm({ party: "", amount: 0, description: "" });
  };

  const filteredData = payables.filter(p => 
    p.party.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter">Accounts Payable</h1>
            <p className="text-sm font-bold text-orange-500 uppercase tracking-widest flex items-center gap-2">
              <Clock size={14} /> Supplier Dues and Pending Payments
            </p>
          </div>
        </div>
        
        {/* INPUT SECTION */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2 md:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Supplier Name</label>
              <input 
                placeholder="Enter supplier or party" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:border-orange-500 transition-all" 
                value={form.party} 
                onChange={e => setForm({...form, party: e.target.value})} 
              />
            </div>

            <div className="space-y-2 md:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Amount to Pay</label>
              <input 
                type="number" 
                placeholder="0.00" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-sm text-orange-600 outline-none focus:border-orange-500 transition-all" 
                value={form.amount || ""} 
                onChange={e => setForm({...form, amount: Number(e.target.value)})} 
              />
            </div>

            <div className="space-y-2 md:col-span-1">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Payment Note</label>
              <input 
                placeholder="Details of debt" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none" 
                value={form.description} 
                onChange={e => setForm({...form, description: e.target.value})} 
              />
            </div>

            <button 
              onClick={handleAdd} 
              className="bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-lg transition-all active:scale-95"
            >
              <UserPlus size={18} /> Record Debt
            </button>
          </div>
        </div>

        {/* LIST SECTION */}
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-8 flex items-center gap-4 border border-slate-200">
           <Search size={20} className="text-slate-400 ml-2" />
           <input 
             type="text" 
             placeholder="Search by supplier name..." 
             className="bg-transparent py-2 font-bold outline-none w-full text-sm" 
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map(p => (
            <div key={p.id} className="bg-white p-6 rounded-[2rem] border-l-8 border-orange-500 shadow-sm group hover:shadow-md transition-all relative">
               <button 
                 onClick={() => { if(confirm("Clear this payable record?")) deleteAccountEntry(p.id, "Payable"); }}
                 className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
               >
                 <Trash2 size={16} />
               </button>
               
               <div className="flex justify-between items-start mb-4">
                 <h3 className="font-black uppercase text-slate-800 tracking-tighter">{p.party}</h3>
                 <span className="text-[10px] font-bold text-slate-400">{p.date}</span>
               </div>
               
               <div className="flex items-baseline gap-1">
                 <span className="text-xs font-black text-orange-600">PKR</span>
                 <p className="text-3xl font-black text-orange-600">{p.amount.toLocaleString()}</p>
               </div>
               
               <p className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-widest border-t pt-3">
                 {p.description || "No specific note"}
               </p>
            </div>
          ))}
          
          {filteredData.length === 0 && (
            <div className="col-span-full py-20 text-center border-2 border-dashed rounded-[2.5rem] border-slate-200">
               <p className="text-slate-300 font-black uppercase text-xs tracking-widest">No Pending Payables</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}