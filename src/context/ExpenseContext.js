"use client";

import { createContext, useContext, useMemo, useState } from "react";

const Context = createContext(null);
export const sample = [
  {
    id: "a1",
    title: "Monthly allowance",
    amount: 12000,
    type: "income",
    category: "Allowance",
    date: "2026-11-01",
    description: "November allowance",
  },
  {
    id: "a2",
    title: "Groceries & snacks",
    amount: 840,
    type: "expense",
    category: "Food",
    date: "2026-11-20",
    description: "Campus market",
  },
  {
    id: "a3",
    title: "Metro pass",
    amount: 650,
    type: "expense",
    category: "Transportation",
    date: "2026-11-18",
    description: "Monthly student pass",
  },
  {
    id: "a4",
    title: "Textbooks",
    amount: 1450,
    type: "expense",
    category: "Education",
    date: "2026-11-16",
    description: "Semester reading",
  },
  {
    id: "a5",
    title: "Cafe with friends",
    amount: 420,
    type: "expense",
    category: "Entertainment",
    date: "2026-11-14",
    description: "Weekend catch-up",
  },
  {
    id: "a6",
    title: "Design gig",
    amount: 3500,
    type: "income",
    category: "Part-time work",
    date: "2026-11-12",
    description: "Poster commission",
  },
  {
    id: "a7",
    title: "Phone bill",
    amount: 399,
    type: "expense",
    category: "Bills",
    date: "2026-11-10",
    description: "Mobile plan",
  },
  {
    id: "a8",
    title: "Pharmacy",
    amount: 280,
    type: "expense",
    category: "Healthcare",
    date: "2026-11-08",
    description: "Personal care",
  },
  {
    id: "a9",
    title: "Birthday gift",
    amount: 720,
    type: "expense",
    category: "Shopping",
    date: "2026-11-05",
    description: "A little something",
  },
  {
    id: "a10",
    title: "Scholarship credit",
    amount: 5000,
    type: "income",
    category: "Scholarship",
    date: "2026-10-03",
    description: "Merit scholarship",
  },
  {
    id: "a11",
    title: "Dinner out",
    amount: 560,
    type: "expense",
    category: "Food",
    date: "2026-10-22",
    description: "With classmates",
  },
  {
    id: "a12",
    title: "Auto rides",
    amount: 340,
    type: "expense",
    category: "Transportation",
    date: "2026-10-19",
    description: "Late class commute",
  },
];
export const expenseCategories = [
  "Food",
  "Transportation",
  "Education",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Bills",
  "Others",
];
export const incomeCategories = [
  "Allowance",
  "Scholarship",
  "Part-time work",
  "Gifts",
  "Others",
];
export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(sample);
  const [budgets, setBudgets] = useState({
    total: 8000,
    Food: 2200,
    Transportation: 1200,
    Education: 1800,
    Shopping: 1000,
    Entertainment: 900,
    Healthcare: 700,
    Bills: 700,
    Others: 500,
  });
  const [opening, setOpening] = useState(10000);
  const [currency, setCurrency] = useState("INR");
  const [profile, setProfile] = useState({ name: "Alex Morgan", upiId: "alex@upi", phone: "+91 98765 43210" });
  const [bankAccounts, setBankAccounts] = useState([{ id: "bank-1", bank: "State Bank of India", holder: "Alex Morgan", lastFour: "4821" }]);
  const value = useMemo(
    () => ({
      transactions,
      setTransactions,
      budgets,
      setBudgets,
      opening,
      setOpening,
      currency,
      setCurrency,
      profile,
      setProfile,
      bankAccounts,
      setBankAccounts,
    }),
    [transactions, budgets, opening, currency, profile, bankAccounts],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useExpenses() {
  return useContext(Context);
}
export function money(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);
}
