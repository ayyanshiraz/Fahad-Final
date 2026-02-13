"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import InvoiceModal from "../../../components/InvoiceModal";
import { Plus, Search, Eye, Edit3, Trash2 } from "lucide-react";
import { useShop } from "../../../context/ShopContext"; 

export default function SalesInvoicePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // --- GLOBAL STORE SE DATA AUR LOGIC NIKALA ---
  const { invoices, addTransaction, updateTransaction, deleteTransaction } = useShop(); 

  // --- MODAL STATE (Mode aur Data control karne ke liye) ---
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

  // --- SAVE / UPDATE HANDLER ---
  const handleSave = (amount: number, type: any, party: string, rows: any[], phone: string, prevBal: number) => {
    if (modal.mode === "add") {
      addTransaction(amount, type, party, rows, phone, prevBal);
    } else if (modal.mode === "edit") {
      updateTransaction(modal.data.id, amount, type, party, rows, phone, prevBal);
    }
    handleCloseModal();
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      {/* Smart Modal with Mode and Data Persistence */}
      <InvoiceModal 
        isOpen={modal.isOpen} 
        onClose={handleCloseModal} 
        onSave={handleSave}
        mode={modal.mode}
        initialData={modal.data}
        defaultType="Sale"
      />

      <div className="flex-1 p-8">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black uppercase text-slate-900">Sale Invoices</h1>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Manage your sales</p>
          </div>
          <button 
            onClick={() => handleOpenModal("add")} 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg active:scale-95 transition-all"
          >
            <Plus size={20} /> Add New Invoice
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex gap-4 border border-slate-200">
           <div className="flex-1 flex items-center gap-3 bg-slate-50 px-4 rounded-xl border border-slate-200">
             <Search size={20} className="text-slate-400" />
             <input type="text" placeholder="Search invoices..." className="bg-transparent py-3 font-bold outline-none w-full text-sm" />
           </div>
        </div>

        {/* Table with Functional Actions */}
        <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 font-black uppercase text-slate-400 text-[10px] tracking-widest">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Amount</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-indigo-50/50 transition-colors font-bold text-sm">
                  <td className="p-4 text-indigo-600">{inv.id}</td>
                  <td className="p-4">{inv.customer}</td>
                  <td className="p-4 text-slate-500 font-medium">{inv.date}</td>
                  <td className="p-4 text-right">PKR {inv.amount.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <span className="px-3 py-1 rounded-lg text-[10px] uppercase tracking-wide bg-emerald-100 text-emerald-700">
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-3">
                      {/* VIEW BUTTON - Lock Modal */}
                      <button 
                        onClick={() => handleOpenModal("view", inv)}
                        className="p-2 text-slate-400 hover:text-indigo-600 transition-colors" 
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      
                      {/* EDIT BUTTON - Unlock Modal for Changes */}
                      <button 
                        onClick={() => handleOpenModal("edit", inv)}
                        className="p-2 text-slate-400 hover:text-emerald-600 transition-colors" 
                        title="Edit Invoice"
                      >
                        <Edit3 size={18} />
                      </button>
                      
                      {/* DELETE BUTTON */}
                      <button 
                        onClick={() => { if(confirm("Are you sure you want to delete this invoice?")) deleteTransaction(inv.id, "Sale"); }}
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
          {invoices.length === 0 && (
            <div className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
              No sales records found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}