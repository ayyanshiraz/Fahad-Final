"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { useShop } from "../../../context/ShopContext";
import { Layers, ChevronRight, Plus, X } from "lucide-react";

export default function CategoryPage() {
  const { inventory, addCategory } = useShop();
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCat, setNewCat] = useState("");

  const handleAdd = () => {
    if(!newCat) return;
    addCategory(newCat);
    setIsAddModalOpen(false);
    setNewCat("");
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={false} onClose={() => {}} />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black uppercase text-slate-900">Categories</h1>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex gap-2">
            <Plus size={20} /> New Category
          </button>
        </div>

        {/* MODAL FOR ADD CATEGORY */}
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 relative">
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4"><X /></button>
              <h2 className="text-xl font-black uppercase mb-6">Add Category</h2>
              <input type="text" placeholder="Category Name (e.g. Spices)" className="w-full p-3 border rounded-xl font-bold mb-4" value={newCat} onChange={e => setNewCat(e.target.value)} />
              <button onClick={handleAdd} className="w-full bg-slate-900 text-white py-4 rounded-xl font-black uppercase">Create</button>
            </div>
          </div>
        )}

        {/* CATEGORY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {inventory.categories.map((cat) => (
            <div key={cat} className={`bg-white p-6 rounded-3xl border-2 transition-all cursor-pointer ${selectedCat === cat ? "border-indigo-600 shadow-lg" : "border-transparent"}`} onClick={() => setSelectedCat(cat)}>
              <div className="bg-indigo-50 text-indigo-600 w-10 h-10 rounded-xl flex items-center justify-center mb-4"><Layers size={20} /></div>
              <h2 className="text-xl font-black uppercase">{cat}</h2>
              <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Click to view items</p>
            </div>
          ))}
        </div>

        {/* FILTERED LIST (View Item Logic) */}
        {selectedCat && (
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase text-indigo-600">{selectedCat} Items List</h3>
              <button onClick={() => setSelectedCat(null)} className="text-slate-400 text-xs font-bold uppercase hover:underline">Clear Filter</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {inventory.products.filter(p => p.cat === selectedCat).map(p => (
                <div key={p.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-sm font-black text-slate-800">{p.name}</p>
                  <p className="text-xs font-bold text-indigo-500 mt-1">PKR {p.price}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}