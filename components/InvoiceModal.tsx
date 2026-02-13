"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Plus, Trash2, Printer, MessageCircle, Save, Tag } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function InvoiceModal({ 
  isOpen, 
  onClose, 
  onSave,
  defaultType = "Sale",
  mode = "add",
  initialData = null 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  // ✅ FIX: Updated Signature to accept discount (7 arguments total)
  onSave: (amount: number, type: any, party: string, rows: any[], discount: number, phone: string, prevBal: number) => void; 
  defaultType?: "Sale" | "Return";
  mode?: "add" | "edit" | "view";
  initialData?: any;
}) {
  const { inventory } = useShop();
  const [view, setView] = useState<"form" | "preview">("form");
  const [isSaving, setIsSaving] = useState(false);
  const [invoiceType, setInvoiceType] = useState<"Sale" | "Return">(defaultType);

  // --- FORM STATES ---
  const [rows, setRows] = useState([{ id: 1, category: "", desc: "", qty: 1, price: 0 }]);
  const [customer, setCustomer] = useState({ name: "", phone: "", prevBalance: 0 });
  const [discount, setDiscount] = useState(0); // ✅ Added Discount State

  useEffect(() => {
    if (isOpen && initialData) {
      setInvoiceType(initialData.type);
      setRows(initialData.rows || []);
      setDiscount(initialData.discount || 0); // Load discount if editing
      setCustomer({ 
        name: initialData.customer, 
        phone: initialData.phone || "", 
        prevBalance: initialData.prevBalance || 0 
      });
      setView("form");
    } else if (isOpen) {
      setInvoiceType(defaultType);
      setRows([{ id: 1, category: "", desc: "", qty: 1, price: 0 }]);
      setDiscount(0);
      setCustomer({ name: "", phone: "", prevBalance: 0 });
      setView("form");
    }
  }, [isOpen, initialData, defaultType]);

  if (!isOpen) return null;

  const isViewOnly = mode === "view";

  // --- CALCULATIONS ---
  const subTotal = rows.reduce((sum, row) => sum + (row.qty * row.price), 0);
  const total = (subTotal - discount) + customer.prevBalance; // ✅ Apply Discount Logic

  const updateRow = (id: number, field: string, val: any) => {
    if (isViewOnly) return;
    setRows(rows.map(r => {
      if (r.id === id) {
        let updatedRow = { ...r, [field]: val };
        if (field === "category") { updatedRow.desc = ""; updatedRow.price = 0; }
        if (field === "desc") {
          const selectedProduct = inventory.products.find(p => p.name === val);
          if (selectedProduct) updatedRow.price = selectedProduct.price;
        }
        return updatedRow;
      }
      return r;
    }));
  };

  const handleAction = (actionType: "save" | "print" | "whatsapp") => {
    if (!customer.name) return alert("Customer Name Required");
    
    if (actionType === "save") {
      setIsSaving(true); 
      setTimeout(() => {
        // ✅ FIX: Sending 7 Arguments (Discount is 5th)
        onSave(total, invoiceType, customer.name, rows, discount, customer.phone, customer.prevBalance); 
        setIsSaving(false);
        onClose(); 
      }, 1000);
    } else if (actionType === "print") {
      window.print();
    } else if (actionType === "whatsapp") {
      const typeText = invoiceType === "Return" ? "Return Note" : "Invoice";
      const msg = `*Fahad Traders ${typeText}*%0ACustomer: ${customer.name}%0ASubtotal: ${subTotal}%0ADiscount: ${discount}%0ATotal: ${total}`;
      window.open(`https://wa.me/${customer.phone}?text=${msg}`, '_blank');
    }
  };

  const addRow = () => {
    if (isViewOnly) return;
    setRows([...rows, { id: Date.now(), category: "", desc: "", qty: 1, price: 0 }]);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl min-h-[600px] rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden border-4 border-white">
        
        {/* --- LEFT SIDE: FORM --- */}
        <div className={`w-full md:w-1/2 p-6 bg-slate-50 border-r overflow-y-auto ${view === 'preview' ? 'hidden md:block' : ''}`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black uppercase text-slate-800">
               {isViewOnly ? "View Details" : mode === "edit" ? "Edit Invoice" : invoiceType + " Entry"}
            </h2>
            <button onClick={onClose} className="bg-red-100 text-red-600 p-2 rounded-full"><X size={20} /></button>
          </div>

          <div className="bg-white p-4 rounded-2xl border mb-6 space-y-4 shadow-sm">
            <input 
              disabled={isViewOnly}
              type="text" placeholder="Customer Name" value={customer.name} 
              onChange={e => setCustomer({...customer, name: e.target.value})} 
              className="w-full p-3 border rounded-xl font-bold text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50" 
            />
            <div className="flex gap-2">
                 <input 
                   disabled={isViewOnly}
                   type="text" placeholder="Phone" value={customer.phone} 
                   onChange={e => setCustomer({...customer, phone: e.target.value})} 
                   className="flex-1 p-3 border rounded-xl font-bold text-sm disabled:bg-slate-50" 
                 />
                 <input 
                   disabled={isViewOnly}
                   type="number" placeholder="Old Bal" value={customer.prevBalance} 
                   onChange={e => setCustomer({...customer, prevBalance: Number(e.target.value)})} 
                   className="w-24 p-3 border rounded-xl font-bold text-red-600 disabled:bg-slate-50 text-center" 
                 />
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="grid grid-cols-12 gap-2 px-2 text-[10px] font-black uppercase text-slate-400">
                <div className="col-span-4">Category</div>
                <div className="col-span-4">Product</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Price</div>
            </div>
            {rows.map((row) => (
              <div key={row.id} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border shadow-sm group relative">
                <select 
                  disabled={isViewOnly}
                  value={row.category} 
                  onChange={(e) => updateRow(row.id, 'category', e.target.value)}
                  className="col-span-4 p-2 bg-slate-50 rounded-lg text-[10px] font-bold outline-none border border-transparent disabled:opacity-100"
                >
                  <option value="">Select</option>
                  {inventory.categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                <select 
                  disabled={isViewOnly || !row.category}
                  value={row.desc} 
                  onChange={(e) => updateRow(row.id, 'desc', e.target.value)}
                  className="col-span-4 p-2 bg-slate-50 rounded-lg text-[10px] font-bold outline-none border border-transparent disabled:opacity-100"
                >
                  <option value="">Item</option>
                  {inventory.products.filter(p => p.cat === row.category).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>

                <input 
                  disabled={isViewOnly}
                  type="number" value={row.qty} 
                  onChange={e => updateRow(row.id, 'qty', Number(e.target.value))} 
                  className="col-span-2 p-2 bg-slate-50 rounded-lg text-xs text-center font-bold disabled:bg-white" 
                />
                
                <div className="col-span-2 text-right font-black text-xs">
                    {(row.qty * row.price).toLocaleString()}
                </div>
                
                {!isViewOnly && (
                  <button onClick={() => setRows(rows.filter(r => r.id !== row.id))} className="absolute -left-2 top-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12}/>
                  </button>
                )}
              </div>
            ))}
            {!isViewOnly && (
              <button onClick={addRow} className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-100">
                <Plus size={16} /> Add Row
              </button>
            )}
          </div>

          {/* ✅ DISCOUNT INPUT FIELD */}
          <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 mb-4 flex items-center justify-between">
             <div className="flex items-center gap-2 text-rose-600 font-black text-xs uppercase">
                <Tag size={16} /> Discount
             </div>
             <input 
               disabled={isViewOnly}
               type="number" 
               placeholder="0" 
               className="bg-white border border-rose-200 rounded-lg p-2 text-right font-black text-rose-600 outline-none w-32 focus:ring-2 ring-rose-500"
               value={discount || ""}
               onChange={(e) => setDiscount(Number(e.target.value))}
             />
          </div>

          <div className={`p-4 rounded-2xl border shadow-inner ${invoiceType === "Return" ? "bg-red-100" : "bg-indigo-900 text-white"}`}>
             <div className="flex justify-between items-center">
                <span className="font-black uppercase text-[10px] tracking-widest opacity-70">Net Payable:</span>
                <span className="text-2xl font-black">PKR {total.toLocaleString()}</span>
             </div>
          </div>
        </div>

        {/* --- RIGHT SIDE: PREVIEW --- */}
        <div className={`w-full md:w-1/2 bg-slate-200 p-8 flex flex-col items-center justify-center relative ${view === 'form' ? 'hidden md:flex' : ''}`}>
          <div id="invoice-print" className="bg-white w-full max-w-[380px] shadow-2xl p-5 text-black font-sans text-[11px] relative">
             <div className="text-center border-b-2 border-black pb-3 mb-3 uppercase">
               <h1 className="text-2xl font-black leading-none">Fahad Traders</h1>
               <p className="font-bold mt-1 tracking-widest">{invoiceType} Bill</p>
             </div>
             <div className="flex justify-between font-bold mb-4">
               <div><p>Client: {customer.name}</p></div>
               <div className="text-right"><p>Date: {initialData?.date || "13-02-26"}</p></div>
             </div>
             <table className="w-full border-collapse border border-black mb-4">
               <thead className="bg-slate-100"><tr><th className="border border-black p-1 text-left">Desc</th><th className="border border-black p-1">Qty</th><th className="border border-black p-1 text-right">Total</th></tr></thead>
               <tbody>
                 {rows.map(r => (
                    <tr key={r.id} className="font-bold border-b border-black/10">
                      <td className="p-1">{r.desc || "---"}</td>
                      <td className="p-1 text-center">{r.qty}</td>
                      <td className="p-1 text-right">{(r.qty * r.price).toLocaleString()}</td>
                    </tr>
                 ))}
               </tbody>
             </table>
             <div className="space-y-1 font-black text-right">
               <p>Subtotal: {subTotal.toLocaleString()}</p>
               {discount > 0 && <p className="text-rose-600">Discount: -{discount.toLocaleString()}</p>}
               <p className="text-blue-600">Previous: {customer.prevBalance.toLocaleString()}</p>
               <p className="text-lg bg-black text-white px-2 py-1 inline-block mt-2">Total: {total.toLocaleString()}</p>
             </div>
          </div>

          <div className="mt-8 flex gap-3 print:hidden">
            <button onClick={() => handleAction("print")} className="bg-slate-800 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2"><Printer size={16}/> Print</button>
            <button onClick={() => handleAction("whatsapp")} className="bg-emerald-600 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2"><MessageCircle size={16}/> WhatsApp</button>
            {!isViewOnly && (
              <button onClick={() => handleAction("save")} disabled={isSaving} className="bg-indigo-600 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] flex gap-2">
                <Save size={16}/> {isSaving ? "Wait..." : mode === "edit" ? "Update" : "Save"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}