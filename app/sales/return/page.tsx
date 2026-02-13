"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import InvoiceModal from "../../../components/InvoiceModal";
import { Plus, Search, Eye, Edit3, Trash2 } from "lucide-react";
import { useShop } from "../../../context/ShopContext"; 

export default function SaleReturnPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- GLOBAL STORE SE DATA AUR LOGIC NIKALA ---
  const { returns, addTransaction, updateTransaction, deleteTransaction } = useShop(); 

  // --- MODAL STATE ---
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

  // ✅ FIX: Updated to accept 7 arguments (Discount added)
  const handleSave = (amount: number, type: any, party: string, rows: any[], discount: number, phone: string, prevBal: number) => {
    if (modal.mode === "add") {
      // ✅ Pass discount to addTransaction
      addTransaction(amount, type, party, rows, discount, phone, prevBal);
    } else if (modal.mode === "edit") {
      // ✅ Pass discount to updateTransaction
      updateTransaction(modal.data.id, amount, type, party, rows, discount, phone, prevBal);
    }
    handleCloseModal();
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      {/* Smart Modal with Mode Awareness */}
      <InvoiceModal 
        isOpen={modal.isOpen} 
        onClose={handleCloseModal} 
        onSave={handleSave}
        mode={modal.mode}
        initialData={modal.data}
        defaultType="Return"
      />

      <div className="flex-1 p-8">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900">Sale Returns</h1>
            <p className="text-sm font-bold text-red-400 uppercase tracking-widest">Manage returned items</p>
          </div>
          <button 
            onClick={() => handleOpenModal("add")}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg active:scale-95 transition-all"
          >
            <Plus size={20} /> Add New Return
          </button>
        </div>

         {/* Search Bar */}
         <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex gap-4 border border-slate-200">
           <div className="flex-1 flex items-center gap-3 bg-slate-50 px-4 rounded-xl border border-slate-200">
             <Search size={20} className="text-slate-400" />
             <input type="text" placeholder="Search returns..." className="bg-transparent py-3 font-bold outline-none w-full text-sm" />
           </div>
        </div>

        {/* Table with Functional Actions */}
        <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 font-black uppercase text-slate-400 text-[10px] tracking-widest">
              <tr>
                <th className="p-4">Return ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Refund Amount</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {returns.map((ret) => (
                <tr key={ret.id} className="hover:bg-red-50/50 transition-colors font-bold text-sm">
                  <td className="p-4 text-red-600">{ret.id}</td>
                  <td className="p-4">{ret.customer}</td>
                  <td className="p-4 text-slate-500 font-medium">{ret.date}</td>
                  <td className="p-4 text-red-600 text-right">PKR {ret.amount.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <span className="px-3 py-1 rounded-lg text-[10px] uppercase tracking-wide bg-slate-100 text-slate-600">
                      Paid
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => handleOpenModal("view", ret)}
                        className="p-2 text-slate-400 hover:text-indigo-600 transition-colors" 
                        title="View Receipt"
                      >
                        <Eye size={18} />
                      </button>
                      
                      <button 
                        onClick={() => handleOpenModal("edit", ret)}
                        className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" 
                        title="Edit Return"
                      >
                        <Edit3 size={18} />
                      </button>
                      
                      <button 
                        onClick={() => { if(confirm("Are you sure you want to delete this return record?")) deleteTransaction(ret.id, "Return"); }}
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
          {returns.length === 0 && (
            <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
              No return records found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}