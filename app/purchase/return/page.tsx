"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import PurchaseModal from "../../../components/PurchaseModal";
import { useShop } from "../../../context/ShopContext";
import { Plus, Search, Eye, Edit3, Trash2 } from "lucide-react";

export default function PurchaseReturnPage() {
  // --- STORE SE DATA AUR FUNCTIONS NIKALAY ---
  const { purchaseReturns, addTransaction, updateTransaction, deleteTransaction } = useShop();
  
  // --- MODAL STATE (Mode aur Data ke liye) ---
  const [modal, setModal] = useState({ 
    isOpen: false, 
    mode: "add" as "add" | "edit" | "view", 
    data: null as any 
  });

  const handleOpenModal = (mode: "add" | "edit" | "view", data: any = null) => {
    setModal({ isOpen: true, mode, data });
  };

  const handleCloseModal = () => {
    setModal({ isOpen: false, mode: "add", data: null });
  };

  const handleSave = (amount: number, type: any, party: string, rows: any[], phone: string) => {
    if (modal.mode === "add") {
      addTransaction(amount, type, party, rows, phone);
    } else if (modal.mode === "edit") {
      updateTransaction(modal.data.id, amount, type, party, rows, phone);
    }
    handleCloseModal();
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      
      {/* Updated Modal with Mode and Initial Data */}
      <PurchaseModal 
        isOpen={modal.isOpen} 
        onClose={handleCloseModal} 
        onSave={handleSave} 
        mode={modal.mode}
        initialData={modal.data}
        defaultType="PurchaseReturn" 
      />
      
      <div className="flex-1 p-8">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900 text-rose-600">Purchase Returns</h1>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Outbound Stock Returns</p>
          </div>
          <button 
            onClick={() => handleOpenModal("add")} 
            className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg active:scale-95 transition-all"
          >
            <Plus size={20} /> New Return Entry
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex gap-4 border border-slate-200">
           <div className="flex-1 flex items-center gap-3 bg-slate-50 px-4 rounded-xl border border-slate-200">
             <Search size={20} className="text-slate-400" />
             <input type="text" placeholder="Search return records..." className="bg-transparent py-3 font-bold outline-none w-full text-sm" />
           </div>
        </div>

        {/* Table with Functional Actions */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b font-black uppercase text-slate-400 text-[10px] tracking-widest">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Amount</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseReturns.map((p) => (
                <tr key={p.id} className="font-bold hover:bg-rose-50/50 transition-colors text-sm">
                  <td className="p-4 text-rose-600">{p.id}</td>
                  <td className="p-4">{p.customer}</td>
                  <td className="p-4 text-slate-400 font-medium">{p.date}</td>
                  <td className="p-4 text-right">PKR {p.amount.toLocaleString()}</td>
                  <td className="p-4">
                    <div className="flex justify-center gap-3">
                      {/* VIEW BUTTON - Opens Modal in View Mode */}
                      <button 
                        onClick={() => handleOpenModal("view", p)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition-colors" 
                        title="View Return Detail"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {/* EDIT BUTTON - Opens Modal in Edit Mode */}
                      <button 
                        onClick={() => handleOpenModal("edit", p)}
                        className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" 
                        title="Edit Return Record"
                      >
                        <Edit3 size={18} />
                      </button>
                      
                      {/* DELETE BUTTON */}
                      <button 
                        onClick={() => { if(confirm("Are you sure you want to delete this return record?")) deleteTransaction(p.id, "PurchaseReturn"); }}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors" 
                        title="Delete Record"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {purchaseReturns.length === 0 && (
            <div className="p-12 text-center font-bold text-slate-400 uppercase tracking-widest text-xs">
              No return records found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}