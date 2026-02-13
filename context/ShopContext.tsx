"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

// --- TYPES ---
type InvoiceRow = { id: number; category: string; desc: string; qty: number; price: number };

type Invoice = { 
  id: string; 
  customer: string; 
  date: string; 
  amount: number; 
  discount: number; 
  status: string; 
  type: "Sale" | "Return" | "Purchase" | "PurchaseReturn";
  rows: InvoiceRow[]; 
  phone?: string;
  prevBalance?: number;
};

// ✅ FIX 1: Updated Customer Type
export type Customer = {
  id: string;
  name: string;
  cnic: string;
  phone: string;
  balance: number;
  day: string;      // New Field
  category: string; // New Field
  product: string;  // New Field
};

type AccountEntry = { 
  id: string; 
  date: string; 
  party: string; 
  amount: number; 
  description: string; 
  type: "Expense" | "Payable" | "Receivable" 
};

type JournalEntry = { 
  id: string; 
  date: string; 
  debit: string; 
  credit: string; 
  amount: number; 
  note: string 
};

type Stats = { revenue: number; profit: number; orders: number; customers: number; expenses: number };
type Product = { id: string; cat: string; name: string; price: number };

type ShopContextType = {
  invoices: Invoice[]; returns: Invoice[]; purchases: Invoice[]; purchaseReturns: Invoice[];
  expenses: AccountEntry[]; payables: AccountEntry[]; receivables: AccountEntry[]; journal: JournalEntry[];
  customers: Customer[];
  stats: Stats; inventory: { categories: string[]; products: Product[] };
  
  addTransaction: (amount: number, type: string, partyName: string, rows: InvoiceRow[], discount?: number, phone?: string, prevBal?: number) => void;
  updateTransaction: (id: string, amount: number, type: string, partyName: string, rows: InvoiceRow[], discount?: number, phone?: string, prevBal?: number) => void;
  deleteTransaction: (id: string, type: string) => void;
  
  addAccountEntry: (arg1: any, arg2?: string, arg3?: string, arg4?: string) => void;
  deleteAccountEntry: (id: string, listType: string) => void;
  addJournal: (arg1: any, arg2?: string, arg3?: number, arg4?: string) => void;
  
  // ✅ FIX 2: Updated Signature to accept 6 arguments
  addCustomer: (name: string, cnic: string, phone: string, day: string, category: string, product: string) => void;
  
  addProduct: (product: Product) => void;
  addCategory: (name: string) => void;
};

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState({
    categories: ["Daal", "Rice", "Maslay", "Oil", "Sugar"],
    products: [
      { id: "1", cat: "Daal", name: "Daal Chana", price: 250 },
      { id: "2", cat: "Daal", name: "Daal Moong", price: 320 },
      { id: "11", cat: "Rice", name: "Super Kernel", price: 3500 },
      { id: "16", cat: "Maslay", name: "Red Chilli", price: 800 },
    ]
  });

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [returns, setReturns] = useState<Invoice[]>([]);
  const [purchases, setPurchases] = useState<Invoice[]>([]);
  const [purchaseReturns, setPurchaseReturns] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<AccountEntry[]>([]);
  const [payables, setPayables] = useState<AccountEntry[]>([]);
  const [receivables, setReceivables] = useState<AccountEntry[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  
  // ✅ Customer State
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [stats, setStats] = useState<Stats>({ revenue: 0, profit: 0, orders: 0, customers: 0, expenses: 0 });

  const adjustStats = (amount: number, type: string, undo: boolean = false, discount: number = 0) => {
    const factor = undo ? -1 : 1;
    setStats(prev => {
      let up = { ...prev };
      if (type === "Sale") {
        up.revenue += (amount * factor);
        up.profit += ((amount * 0.10) - discount) * factor;
        up.orders += (1 * factor);
      } else if (type === "Return") {
        up.revenue -= (amount * factor);
        up.profit -= ((amount * 0.10) - discount) * factor;
      } else if (type === "Expense") {
        up.expenses += (amount * factor);
        up.revenue -= (amount * factor);
      }
      return up;
    });
  };

  const addTransaction = (amount: number, type: string, party: string, rows: InvoiceRow[], discount: number = 0, phone?: string, prevBal?: number) => {
    const id = `${type.substring(0,3).toUpperCase()}-${Math.floor(Math.random()*10000)}`;
    const record: Invoice = { 
      id, customer: party, date: new Date().toLocaleDateString(), 
      amount, discount, status: "Paid", type: type as any, rows, phone, prevBalance: prevBal 
    };

    if (type === "Sale") setInvoices([record, ...invoices]);
    else if (type === "Return") setReturns([record, ...returns]);
    else if (type === "Purchase") setPurchases([record, ...purchases]);
    else if (type === "PurchaseReturn") setPurchaseReturns([record, ...purchaseReturns]);
    
    adjustStats(amount, type, false, discount);
  };

  const updateTransaction = (id: string, amount: number, type: string, party: string, rows: InvoiceRow[], discount: number = 0, phone?: string, prevBal?: number) => {
    const lists: any = { Sale: setInvoices, Return: setReturns, Purchase: setPurchases, PurchaseReturn: setPurchaseReturns };
    const currentLists: any = { Sale: invoices, Return: returns, Purchase: purchases, PurchaseReturn: purchaseReturns };
    
    const oldItem = currentLists[type].find((i: any) => i.id === id);
    if (oldItem) {
      adjustStats(oldItem.amount, type, true, oldItem.discount || 0); 
      lists[type]((prev: any[]) => prev.map(item => 
        item.id === id ? { ...item, customer: party, amount, discount, rows, phone, prevBalance: prevBal } : item
      ));
      adjustStats(amount, type, false, discount); 
    }
  };

  const deleteTransaction = (id: string, type: string) => {
    const lists: any = { Sale: setInvoices, Return: setReturns, Purchase: setPurchases, PurchaseReturn: setPurchaseReturns };
    const currentLists: any = { Sale: invoices, Return: returns, Purchase: purchases, PurchaseReturn: purchaseReturns };
    const item = currentLists[type].find((i: any) => i.id === id);
    if (item) {
      adjustStats(item.amount, type, true, item.discount || 0);
      lists[type]((prev: any[]) => prev.filter(i => i.id !== id));
    }
  };

  const addAccountEntry = (arg1: any, arg2?: string, arg3?: string, arg4?: string) => {
    let entry: AccountEntry;
    let listType = "";
    if (typeof arg1 === 'object') {
        entry = arg1;
        listType = arg2 || "Expense";
    } else {
        listType = arg4 || "Expense";
        entry = {
            id: `${listType.substring(0,3).toUpperCase()}-${Date.now()}`,
            date: new Date().toLocaleDateString(),
            amount: Number(arg1),
            party: arg2 || "",
            description: arg3 || "",
            type: listType as any
        };
    }
    const target = listType.toLowerCase();
    if (target.includes("expense")) { setExpenses(prev => [entry, ...prev]); adjustStats(entry.amount, "Expense"); } 
    else if (target.includes("payable")) setPayables(prev => [entry, ...prev]);
    else if (target.includes("receivable")) setReceivables(prev => [entry, ...prev]);
  };

  const addJournal = (arg1: any, arg2?: string, arg3?: number, arg4?: string) => {
      let entry: JournalEntry;
      if (typeof arg1 === 'object') { entry = arg1; } 
      else { 
          entry = { id: `JV-${Date.now()}`, date: new Date().toLocaleDateString(), debit: arg1, credit: arg2 || "", amount: Number(arg3), note: arg4 || "" };
      }
      setJournal(prev => [entry, ...prev]);
  };

  const deleteAccountEntry = (id: string, listType: string) => {
    if (listType === "Expense") {
      const item = expenses.find(e => e.id === id);
      if (item) { adjustStats(item.amount, "Expense", true); setExpenses(expenses.filter(e => e.id !== id)); }
    } else if (listType === "Payable") setPayables(payables.filter(p => p.id !== id));
    else if (listType === "Receivable") setReceivables(receivables.filter(r => r.id !== id));
  };

  // ✅ FIX 3: Implementation Updated to accept all 6 arguments
  const addCustomer = (name: string, cnic: string, phone: string, day: string, category: string, product: string) => {
    const newCustomer: Customer = {
      id: `CUST-${Date.now()}`,
      name,
      cnic,
      phone,
      day,      // Now these variables exist in function scope
      category, 
      product,  
      balance: 0
    };
    setCustomers(prev => [newCustomer, ...prev]);
  };

  const addProduct = (p: Product) => setInventory(v => ({ ...v, products: [p, ...v.products] }));
  const addCategory = (n: string) => setInventory(v => ({ ...v, categories: [...v.categories, n] }));

  return (
    <ShopContext.Provider value={{ 
      invoices, returns, purchases, purchaseReturns, expenses, payables, receivables, journal, stats, inventory, customers,
      addTransaction, updateTransaction, deleteTransaction, addAccountEntry, deleteAccountEntry, addJournal, addProduct, addCategory, addCustomer 
    }}>
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used within a ShopProvider");
  return context;
}