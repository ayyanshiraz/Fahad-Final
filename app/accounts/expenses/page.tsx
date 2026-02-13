"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { Plus, Receipt, Trash2 } from "lucide-react";

export default function ExpensesPage() {
  const { expenses, addAccountEntry, stats, deleteAccountEntry } = useShop();
  const [form, setForm] = useState({ party: "", amount: 0, description: "" });

  const handleAdd = () => {
    // 1. Validation: Amount aur Party zaroori hain
    if (!form.amount || !form.party) {
      alert("Please enter both category and amount");
      return;
    }

    // 2. ERROR FIX: Ab hum 4 alag arguments bhej rahe hain jesa Context mein define hai
    // addAccountEntry(amount, party, description, listType)
    addAccountEntry(
      form.amount, 
      form.party, 
      form.description, 
      "Expense" // listType singular hona chahiye jesa context mein hai
    );

    // 3. Form Reset
    setForm({ party: "", amount: 0, description: "" });
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black uppercase">Business Expenses</h1>
            <p className="text-sm font-bold text-rose-500 uppercase">
              Total Spent: PKR {stats.expenses.toLocaleString()}
            </p>
          </div>
        </div>

        {/* INPUT SECTION */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 px-2">Expense Category</label>
            <input 
              placeholder="Electricity, Rent, etc" 
              className="w-full p-3 border rounded-xl font-bold" 
              value={form.party} 
              onChange={e => setForm({...form, party: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 px-2">Amount</label>
            <input 
              type="number" 
              className="w-full p-3 border rounded-xl font-bold text-rose-600" 
              value={form.amount || ""} 
              onChange={e => setForm({...form, amount: Number(e.target.value)})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 px-2">Note</label>
            <input 
              placeholder="Any details..." 
              className="w-full p-3 border rounded-xl font-bold" 
              value={form.description} 
              onChange={e => setForm({...form, description: e.target.value})} 
            />
          </div>
          <button 
            onClick={handleAdd} 
            className="bg-rose-600 text-white py-3.5 rounded-xl font-black uppercase text-xs shadow-lg shadow-rose-600/20 active:scale-95 transition-all"
          >
            Add Expense
          </button>
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white rounded-3xl border overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-4 text-xs font-black uppercase text-slate-400">Date</th>
                <th className="p-4 text-xs font-black uppercase text-slate-400">Category</th>
                <th className="p-4 text-xs font-black uppercase text-slate-400">Note</th>
                <th className="p-4 text-xs font-black uppercase text-slate-400 text-right">Amount</th>
                <th className="p-4 text-xs font-black uppercase text-slate-400 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {expenses.map(exp => (
                <tr key={exp.id} className="font-bold hover:bg-rose-50/50 transition-colors">
                  <td className="p-4 text-slate-400">{exp.date}</td>
                  <td className="p-4">{exp.party}</td>
                  <td className="p-4 text-xs font-medium text-slate-500">{exp.description || "---"}</td>
                  <td className="p-4 text-right text-rose-600">PKR {exp.amount.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => { if(confirm("Delete record?")) deleteAccountEntry(exp.id, "Expense"); }}
                      className="text-slate-300 hover:text-rose-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {expenses.length === 0 && (
            <div className="p-10 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
              No expenses recorded yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}