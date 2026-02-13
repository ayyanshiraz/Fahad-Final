"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Home, ShoppingCart, Package, ShoppingBag, 
  FileText, BarChart, Settings, ChevronDown, ChevronRight, X,
  Users // ✅ Import Users Icon
} from 'lucide-react';

const menuItems = [
  { name: 'Home', icon: Home, href: '/' },
  { 
    name: 'Sales', 
    icon: ShoppingCart, 
    submenu: [
      { name: 'Sale Invoice', href: '/sales/invoice' },
      { name: 'Sale Return', href: '/sales/return' },
    ]
  },
  { 
    name: 'Inventory', 
    icon: Package, 
    submenu: [
      { name: 'Products', href: '/inventory/products' },
      { name: 'Category', href: '/inventory/category' },
      { name: 'Brand', href: '/inventory/brand' },
    ]
  },
  { 
    name: 'Purchase', 
    icon: ShoppingBag, 
    submenu: [
      { name: 'Purchase Invoice', href: '/purchase/invoice' },
      { name: 'Purchase Return', href: '/purchase/return' },
    ]
  },
  { 
    name: 'Accounts', 
    icon: FileText, 
    submenu: [
      { name: 'Accounts Payable', href: '/accounts/payable' },
      { name: 'Accounts Receivable', href: '/accounts/receivable' },
      { name: 'Expenses', href: '/accounts/expenses' },
      { name: 'Journal Voucher', href: '/accounts/journal' },
    ]
  },
  // ✅ ADDED: Customers Link
  { name: 'Customers', icon: Users, href: '/customers' },
  
  { 
    name: 'Reports', 
    icon: BarChart, 
    submenu: [
      { name: 'Profit & Loss', href: '/reports/profit-loss' },
      { name: 'Customer Ledger', href: '/reports/customer-ledger' },
    ]
  },
  { name: 'Settings', icon: Settings, href: '/settings' },
];

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const toggleSubmenu = (name: string) => {
    setOpenSubmenu(openSubmenu === name ? null : name);
  };

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        ></div>
      )}

      <aside 
        className={`fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="relative h-8 w-8">
               <Image src="/logo.png" alt="Logo" fill className="object-contain" />
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 leading-none">Fahad</h2>
              <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">Traders</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="bg-red-50 text-red-500 p-2 rounded-lg hover:bg-red-100 transition-colors shadow-sm active:scale-95"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        <nav className="p-4 flex-1 overflow-y-auto custom-scrollbar">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.name}>
                {item.submenu ? (
                  <div>
                    <button 
                      onClick={() => toggleSubmenu(item.name)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl transition-all font-bold text-sm ${
                        openSubmenu === item.name 
                          ? 'bg-indigo-50 text-indigo-700' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={20} className={openSubmenu === item.name ? "text-indigo-600" : "text-slate-400"} />
                        <span>{item.name}</span>
                      </div>
                      {openSubmenu === item.name ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                    
                    {openSubmenu === item.name && (
                      <ul className="ml-9 mt-1 space-y-1 border-l-2 border-indigo-100 pl-3">
                        {item.submenu.map((subItem) => (
                          <li key={subItem.name}>
                            <Link 
                              href={subItem.href} 
                              className="block py-2 px-3 rounded-lg text-xs font-bold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 transition-colors"
                            >
                              {subItem.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link 
                    href={item.href} 
                    className="flex items-center gap-3 p-3 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all font-bold text-sm"
                  >
                    <item.icon size={20} className="text-slate-400 group-hover:text-indigo-600" />
                    <span>{item.name}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50">
           <p className="text-[10px] text-center font-bold text-slate-400 uppercase">
             v1.0.0 Developed by Skyztec
           </p>
        </div>
      </aside>
    </>
  );
}