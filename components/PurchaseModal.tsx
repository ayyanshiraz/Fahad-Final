"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Plus, Trash2, Printer, MessageCircle, Save, Truck } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function PurchaseModal({ 
  isOpen, 
  onClose, 
  onSave, 
  defaultType = "Purchase",
  mode = "add",        // New: add, edit, or view
  initialData = null   // New: Data for Edit/View
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (amount: number, type: any, party: string, rows: any[], phone: string) => void;
  defaultType?: "Purchase" | "PurchaseReturn";
  mode?: "add" | "edit" | "view";
  initialData?: any;
}) {
  const { inventory } = useShop();
  
  // --- STATES ---
  const [view, setView] = useState<"form" | "preview">("form");
  const [isSaving, setIsSaving] = useState(false);
  const [invoiceType, setInvoiceType] = useState<"Purchase" | "PurchaseReturn">(defaultType);
  const [rows, setRows] = useState([{ id: 1, category: "", desc: "", qty: 1, price: 0 }]);
  const [supplier, setSupplier] = useState({ name: "", phone: "" });

  // --- POPULATE DATA FOR EDIT/VIEW ---
  useEffect(() => {
    if (isOpen && initialData) {
      setInvoiceType(initialData.type);
      setRows(initialData.rows || []);
      setSupplier({ 
        name: initialData.customer, 
        phone: initialData.phone || "" 
      });
      setView("form");
    } else if (isOpen) {
      // Reset for New Entry
      setInvoiceType(defaultType);
      setRows([{ id: 1, category: "", desc: "", qty: 1, price: 0 }]);
      setSupplier({ name: "", phone: "" });
      setView("form");
    }
  }, [isOpen, initialData, defaultType]);

  if (!isOpen) return null;

  const isViewOnly = mode === "view";

  // --- CALCULATIONS ---
  const subTotal = rows.reduce((sum, row) => sum + (row.qty * row.price), 0);

  // --- HANDLERS ---
  const updateRow = (id: number, field: string, val: any) => {
    if (isViewOnly) return;
    setRows(rows.map(r => {
      if (r.id === id) {
        let updatedRow = { ...r, [field]: val };
        if (field === "category") {
          updatedRow.desc = "";
          updatedRow.price = 0;
        }
        if (field === "desc") {
          const prod = inventory.products.find(p => p.name === val);
          if (prod) updatedRow.price = prod.price;
        }
        return updatedRow;
      }
      return r;
    }));
  };

  const handleAction = (action: "save" | "print" | "whatsapp") => {
    if (!supplier.name) return alert("Supplier Name Required");
    
    if (action === "save") {
      setIsSaving(true);
      setTimeout(() => {
        onSave(subTotal, invoiceType, supplier.name, rows, supplier.phone);
        setIsSaving(false);
        onClose();
      }, 1000);
    } else if (action === "print") {
      window.print();
    } else if (action === "whatsapp") {
      const msg = `*Fahad Traders ${invoiceType}*%0ASupplier: ${supplier.name}%0ATotal: ${subTotal}`;
      window.open(`https://wa.me/${supplier.phone}?text=${msg}`, '_blank');
    }
  };

  const addRow = () => {
    if (isViewOnly) return;
    setRows([...rows, { id: Date.now(), category: "", desc: "", qty: 1, price: 0 }]);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl min-h-[600px] rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden border-4 border-white">
        
        {/* --- LEFT SIDE: ENTRY FORM --- */}
        <div className={`w-full md:w-1/2 p-6 bg-slate-50 border-r overflow-y-auto ${view === 'preview' ? 'hidden md:block' : ''}`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className={`text-xl font-black uppercase ${invoiceType === 'PurchaseReturn' ? 'text-rose-600' : 'text-orange-600'}`}>
              {isViewOnly ? "View Purchase" : mode === "edit" ? "Edit Purchase" : invoiceType + " Entry"}
            </h2>
            <button onClick={onClose} className="bg-white p-2 rounded-full shadow-sm text-slate-400"><X size={20}/></button>
          </div>

          {/* Toggle Type */}
          {!isViewOnly && (
            <div className="flex gap-2 mb-6 bg-white p-2 rounded-xl border">
               <button onClick={() => setInvoiceType("Purchase")} className={`flex-1 py-2 font-black rounded-lg text-xs uppercase transition-all ${invoiceType === "Purchase" ? "bg-orange-500 text-white" : "text-slate-400 hover:bg-slate-50"}`}>Purchase</button>
               <button onClick={() => setInvoiceType("PurchaseReturn")} className={`flex-1 py-2 font-black rounded-lg text-xs uppercase transition-all ${invoiceType === "PurchaseReturn" ? "bg-rose-500 text-white" : "text-slate-400 hover:bg-slate-50"}`}>Return</button>
            </div>
          )}

          {/* Supplier Info */}
          <div className="space-y-4 mb-6">
            <input 
              disabled={isViewOnly}
              placeholder="Supplier Name" 
              className="w-full p-3 border rounded-xl font-bold text-sm disabled:bg-slate-100" 
              value={supplier.name} 
              onChange={e => setSupplier({...supplier, name: e.target.value})} 
            />
            <input 
              disabled={isViewOnly}
              placeholder="Supplier Phone" 
              className="w-full p-3 border rounded-xl font-bold text-sm disabled:bg-slate-100" 
              value={supplier.phone} 
              onChange={e => setSupplier({...supplier, phone: e.target.value})} 
            />
          </div>

          {/* Rows */}
          <div className="space-y-3 mb-6">
            <div className="grid grid-cols-12 gap-2 px-2 text-[10px] font-black uppercase text-slate-400">
                <div className="col-span-4">Category</div>
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Qty</div>
            </div>
            {rows.map((row) => (
              <div key={row.id} className="grid grid-cols-12 gap-2 bg-white p-2 rounded-xl border shadow-sm group relative">
                <select 
                  disabled={isViewOnly}
                  className="col-span-4 p-2 bg-slate-50 rounded-lg text-xs font-bold border-none outline-none disabled:opacity-100" 
                  value={row.category} 
                  onChange={e => updateRow(row.id, 'category', e.target.value)}
                >
                  <option value="">Category</option>
                  {inventory.categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select 
                  disabled={isViewOnly || !row.category}
                  className="col-span-5 p-2 bg-slate-50 rounded-lg text-xs font-bold border-none outline-none disabled:opacity-100" 
                  value={row.desc} 
                  onChange={e => updateRow(row.id, 'desc', e.target.value)}
                >
                  <option value="">Product Name</option>
                  {inventory.products.filter(p => p.cat === row.category).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
                <input 
                  disabled={isViewOnly}
                  type="number" 
                  className="col-span-2 p-2 bg-slate-50 rounded-lg text-xs text-center font-bold disabled:bg-white" 
                  value={row.qty} 
                  onChange={e => updateRow(row.id, 'qty', Number(e.target.value))} 
                />
                {!isViewOnly && (
                  <button onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="col-span-1 text-red-400 hover:text-red-600 flex justify-center"><Trash2 size={16}/></button>
                )}
              </div>
            ))}
            {!isViewOnly && (
              <button onClick={addRow} className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold text-xs flex items-center justify-center gap-2">
                <Plus size={16} /> Add Another Row
              </button>
            )}
          </div>

          <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 flex justify-between items-center">
             <span className="font-black text-slate-600 uppercase text-xs">Grand Total:</span>
             <span className="text-xl font-black text-orange-700">PKR {subTotal.toLocaleString()}</span>
          </div>
          
          <button onClick={() => setView('preview')} className="md:hidden w-full bg-slate-900 text-white py-3 rounded-xl font-bold mt-4 uppercase">Preview {invoiceType}</button>
        </div>

        {/* --- RIGHT SIDE: PREVIEW & ACTIONS --- */}
        <div className={`w-full md:w-1/2 bg-slate-200 p-8 flex flex-col items-center justify-center relative ${view === 'form' ? 'hidden md:flex' : ''}`}>
          <button onClick={onClose} className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-lg text-slate-800 z-10 hidden md:block"><X size={24} /></button>

          {/* RECEIPT PREVIEW */}
          <div id="purchase-print" className="bg-white w-full max-w-[380px] shadow-2xl p-5 text-black font-sans text-[11px] relative">
             <div className="text-center border-b-2 border-black pb-3 mb-3">
               <h1 className="text-2xl font-black uppercase leading-none">Fahad Traders</h1>
               <p className="font-bold mt-1 uppercase tracking-widest">{invoiceType} Bill</p>
             </div>
             <div className="flex justify-between font-bold mb-4">
               <div><p>Supplier: {supplier.name}</p><p>Contact: {supplier.phone}</p></div>
               <div className="text-right"><p>Date: {initialData?.date || "13-02-26"}</p><p>Serial: {initialData?.id || "#NEW"}</p></div>
             </div>
             <table className="w-full border-collapse border border-black mb-4">
               <thead className="bg-slate-100 font-black"><tr><th className="border border-black p-1 text-left">Description</th><th className="border border-black p-1">Qty</th><th className="border border-black p-1 text-right">Price</th></tr></thead>
               <tbody>
                 {rows.map(r => (
                   <tr key={r.id} className="font-bold">
                     <td className="border border-black p-1">{r.desc || "---"}</td>
                     <td className="border border-black p-1 text-center">{r.qty}</td>
                     <td className="border border-black p-1 text-right">{r.price.toLocaleString()}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
             <div className="text-right font-black border-t-2 border-black pt-2 text-sm uppercase">
                Total Bill: PKR {subTotal.toLocaleString()}
             </div>
             <div className="mt-8 text-center italic font-urdu text-sm border-t border-dotted border-black pt-4">سیلز مین سے لین دین کے لیے رابطہ کریں</div>
          </div>

          {/* ACTIONS */}
          <div className="mt-8 flex gap-3 print:hidden">
            <button onClick={() => handleAction("print")} className="bg-slate-800 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2 shadow-lg hover:bg-slate-900"><Printer size={16}/> Print</button>
            <button onClick={() => handleAction("whatsapp")} className="bg-emerald-600 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2 shadow-lg hover:bg-emerald-700"><MessageCircle size={16}/> WhatsApp</button>
            
            {!isViewOnly && (
              <button onClick={() => handleAction("save")} disabled={isSaving} className="bg-indigo-600 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2 shadow-lg hover:bg-indigo-700">
                <Save size={16}/> {isSaving ? "Wait..." : mode === "edit" ? "Update" : "Save"}
              </button>
            )}
          </div>
          {isViewOnly && <p className="mt-4 text-slate-500 font-bold text-[10px] uppercase tracking-widest">Preview Mode Only</p>}
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #purchase-print, #purchase-print * { visibility: visible; }
          #purchase-print { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; }
        }
      `}</style>
    </div>
  );
}