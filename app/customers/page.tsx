"use client";
import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { useShop } from '../../context/ShopContext';
import { UserPlus, Search, Phone, User, Calendar, Tag, Package, X } from 'lucide-react';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function CustomersPage() {
  const { customers, addCustomer, inventory } = useShop(); // inventory bhi chahiye dropdown ke liye
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // ✅ Updated Form State
  const [formData, setFormData] = useState({ 
    name: "", cnic: "", phone: "", 
    day: "Monday", category: "", product: "" 
  });

  const handleSave = () => {
    if (!formData.name) return alert("Name is required");
    // Pass new fields to function
    addCustomer(formData.name, formData.cnic, formData.phone, formData.day, formData.category, formData.product);
    setFormData({ name: "", cnic: "", phone: "", day: "Monday", category: "", product: "" });
    setIsModalOpen(false);
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm) ||
    c.day.toLowerCase().includes(searchTerm.toLowerCase()) // Day se bhi search ho sakay ga
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 p-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
           <div>
             <h1 className="text-3xl font-black uppercase text-slate-900">Customers</h1>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Route & Client Management</p>
           </div>
           
           <div className="flex gap-4 w-full md:w-auto">
             <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-200 flex-1">
                <Search size={18} className="text-slate-400" />
                <input placeholder="Search Name, Phone or Day..." className="bg-transparent outline-none text-sm font-bold w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
             </div>
             <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black uppercase text-xs flex items-center gap-2 shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">
               <UserPlus size={18} /> Add New
             </button>
           </div>
        </div>

        {/* LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {filteredCustomers.map((c) => (
             <div key={c.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 hover:border-indigo-200 transition-all relative overflow-hidden group">
                {/* Day Badge */}
                <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-black uppercase px-4 py-2 rounded-bl-2xl">
                   {c.day}
                </div>

                <div className="flex items-center gap-3 mb-4">
                   <div className="bg-indigo-50 p-3 rounded-full text-indigo-600"><User size={24} /></div>
                   <div>
                      <h3 className="text-xl font-black text-slate-800 leading-none">{c.name}</h3>
                      <p className="text-[10px] text-slate-400 font-bold mt-1">{c.id}</p>
                   </div>
                </div>

                <div className="space-y-3 bg-slate-50 p-4 rounded-xl mb-4">
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-600"><Phone size={14} className="text-indigo-400" /> {c.phone || "---"}</div>
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-600"><Tag size={14} className="text-emerald-400" /> {c.category || "No Category"}</div>
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-600"><Package size={14} className="text-orange-400" /> {c.product || "No Product"}</div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                   <span className="text-xs font-black text-slate-400 uppercase">Balance</span>
                   <span className="text-lg font-black text-slate-900">PKR {c.balance.toLocaleString()}</span>
                </div>
             </div>
           ))}
        </div>
      </div>

      {/* ADD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-lg p-8 rounded-[2.5rem] shadow-2xl relative h-[90vh] overflow-y-auto">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 bg-red-50 text-red-500 p-2 rounded-full hover:bg-red-100"><X size={20}/></button>
              <h2 className="text-2xl font-black uppercase text-slate-900 mb-6">New Customer</h2>

              <div className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Full Name</label>
                       <input type="text" className="w-full p-3 bg-slate-50 rounded-xl font-bold outline-none border focus:border-indigo-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2">CNIC</label>
                       <input type="text" className="w-full p-3 bg-slate-50 rounded-xl font-bold outline-none border focus:border-indigo-500" value={formData.cnic} onChange={e => setFormData({...formData, cnic: e.target.value})} />
                    </div>
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2">WhatsApp</label>
                       <input type="text" className="w-full p-3 bg-slate-50 rounded-xl font-bold outline-none border focus:border-indigo-500" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                    </div>
                 </div>

                 {/* ✅ NEW: Day Selection */}
                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Visit Day</label>
                    <div className="grid grid-cols-4 gap-2">
                       {DAYS.map(d => (
                          <button 
                            key={d} 
                            onClick={() => setFormData({...formData, day: d})}
                            className={`p-2 rounded-lg text-[10px] font-bold uppercase transition-all ${formData.day === d ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                          >
                            {d.substring(0,3)}
                          </button>
                       ))}
                    </div>
                 </div>

                 {/* ✅ NEW: Category & Product Selection */}
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Category</label>
                       <select 
                         className="w-full p-3 bg-slate-50 rounded-xl font-bold outline-none border focus:border-indigo-500 text-sm"
                         value={formData.category}
                         onChange={e => setFormData({...formData, category: e.target.value, product: ""})} // Reset product on cat change
                       >
                          <option value="">Select</option>
                          {inventory.categories.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                    </div>
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Product</label>
                       <select 
                         className="w-full p-3 bg-slate-50 rounded-xl font-bold outline-none border focus:border-indigo-500 text-sm"
                         value={formData.product}
                         onChange={e => setFormData({...formData, product: e.target.value})}
                         disabled={!formData.category}
                       >
                          <option value="">Select</option>
                          {inventory.products
                             .filter(p => p.cat === formData.category)
                             .map(p => <option key={p.id} value={p.name}>{p.name}</option>)
                          }
                       </select>
                    </div>
                 </div>

                 <button onClick={handleSave} className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-black uppercase shadow-lg hover:bg-indigo-700 active:scale-95 transition-all mt-4">
                    Save Customer
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}