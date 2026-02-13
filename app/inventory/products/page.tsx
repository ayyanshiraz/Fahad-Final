"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { Plus, Search, X } from "lucide-react";

export default function ProductsPage() {
  const { inventory, addProduct } = useShop();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Form State
  const [newProd, setNewProd] = useState({ name: "", cat: "Daal", price: 0 });

  const handleAdd = () => {
    if(!newProd.name) return;
    addProduct({ id: Date.now().toString(), ...newProd });
    setIsAddModalOpen(false);
    setNewProd({ name: "", cat: "Daal", price: 0 });
  };

  const filteredProducts = inventory.products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black uppercase text-slate-900">Products</h1>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg"
          >
            <Plus size={20} /> Add New Item
          </button>
        </div>

        {/* MODAL FOR ADD PRODUCT */}
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl relative">
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 text-slate-400"><X /></button>
              <h2 className="text-xl font-black uppercase mb-6">Add New Product</h2>
              <div className="space-y-4">
                <input type="text" placeholder="Product Name" className="w-full p-3 border rounded-xl font-bold" value={newProd.name} onChange={e => setNewProd({...newProd, name: e.target.value})} />
                <select className="w-full p-3 border rounded-xl font-bold" value={newProd.cat} onChange={e => setNewProd({...newProd, cat: e.target.value})}>
                  {inventory.categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="Price" className="w-full p-3 border rounded-xl font-bold" value={newProd.price} onChange={e => setNewProd({...newProd, price: Number(e.target.value)})} />
                <button onClick={handleAdd} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black uppercase tracking-widest">Save Product</button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white p-4 rounded-2xl border mb-6 flex items-center gap-3">
          <Search size={20} className="text-slate-400" />
          <input type="text" placeholder="Search by name..." className="flex-1 outline-none font-bold text-sm" onChange={(e) => setSearchTerm(e.target.value)} />
        </div>

        <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr><th className="p-4 uppercase font-black text-slate-400">Name</th><th className="p-4 uppercase font-black text-slate-400">Category</th><th className="p-4 uppercase font-black text-slate-400">Price</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(p => (
                <tr key={p.id} className="font-bold">
                  <td className="p-4">{p.name}</td>
                  <td className="p-4 text-indigo-600">{p.cat}</td>
                  <td className="p-4 font-black">PKR {p.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}