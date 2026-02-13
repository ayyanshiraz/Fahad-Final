"use client";
import { useState } from "react";
import Sidebar from "../../../components/Sidebar";
import { Award, Plus, X } from "lucide-react";

export default function BrandPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [brands, setBrands] = useState([
    { id: 1, name: "Mehran Foods" },
    { id: 2, name: "Guard Rice" }
  ]);
  const [newBrand, setNewBrand] = useState("");

  const handleAdd = () => {
    if(!newBrand) return;
    setBrands([...brands, { id: Date.now(), name: newBrand }]);
    setIsAddModalOpen(false);
    setNewBrand("");
  };

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black uppercase text-slate-900">Brands</h1>
          <button onClick={() => setIsAddModalOpen(true)} className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg">
            <Plus size={20} /> Add New Brand
          </button>
        </div>

        {/* MODAL FOR ADD BRAND */}
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl p-8 relative">
              <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4"><X /></button>
              <h2 className="text-xl font-black uppercase mb-6 text-slate-800">New Brand Name</h2>
              <input type="text" placeholder="Enter Brand (e.g. Nestlé)" className="w-full p-4 border rounded-2xl font-black mb-6" value={newBrand} onChange={e => setNewBrand(e.target.value)} />
              <button onClick={handleAdd} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20">Save Brand</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {brands.map((brand) => (
            <div key={brand.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center">
              <div className="bg-slate-100 p-4 rounded-2xl text-slate-600 mb-4"><Award size={32} /></div>
              <h3 className="text-lg font-black text-slate-800 uppercase text-center leading-none">{brand.name}</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">Official Partner</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}