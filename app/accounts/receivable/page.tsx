"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { Users, HandCoins, Plus, Search, Trash2 } from "lucide-react";

export default function ReceivablePage() {
  const { receivables, addAccountEntry, deleteAccountEntry } = useShop();
  const [searchTerm, setSearchTerm] = useState("");

  const [form, setForm] = useState({ party: "", amount: 0, description: "" });

  const totalReceivable = receivables.reduce((sum, item) => sum + item.amount, 0);

  const handleAddEntry = () => {
    if (form.amount <= 0 || !form.party) {
      alert("Please enter customer name and amount");
      return;
    }

    // ERROR FIX: Passing 4 separate arguments as defined in ShopContext
    // Logic: addAccountEntry(amount, party, description, listType)
    addAccountEntry(
      form.amount,
      form.party,
      form.description,
      "Receivable" // listType matched with Context types
    );
    
    setForm({ party: "", amount: 0, description: "" });
  };

  const filteredData = receivables.filter(item => 
    item.party.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900 tracking-tighter">Accounts Receivable</h1>
            <p className="text-sm font-bold text-indigo-500 uppercase tracking-widest">Customer Dues and Market Credit</p>
          </div>
          <div className="bg-white px-6 py-4 rounded-[1.5rem] shadow-sm border border-slate-200 text-right">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total to Receive</p>
             <p className="text-2xl font-black text-indigo-600">PKR {totalReceivable.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Customer Name</label>
              <input 
                placeholder="Enter customer name" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none"
                value={form.party}
                onChange={(e) => setForm({...form, party: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Amount</label>
              <input 
                type="number" 
                placeholder="0.00" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-sm text-indigo-600"
                value={form.amount || ""}
                onChange={(e) => setForm({...form, amount: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">Payment Note</label>
              <input 
                placeholder="Details of due" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm"
                value={form.description}
                onChange={(e) => setForm({...form, description: e.target.value})}
              />
            </div>
            <button 
              onClick={handleAddEntry}
              className="bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg active:scale-95 transition-all"
            >
              Record Due
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left font-bold text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400">Date</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400">Customer</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 text-right">Balance Due</th>
                <th className="p-5 text-[10px] font-black uppercase text-slate-400 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-indigo-50/30">
                  <td className="p-5 text-slate-400">{item.date}</td>
                  <td className="p-5 text-slate-800 uppercase">{item.party}</td>
                  <td className="p-5 text-right text-indigo-600 font-black">PKR {item.amount.toLocaleString()}</td>
                  <td className="p-5 text-center">
                    <button 
                      onClick={() => { if(confirm("Clear this record?")) deleteAccountEntry(item.id, "Receivable"); }}
                      className="text-slate-300 hover:text-rose-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}