"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onValue, ref, set } from "firebase/database";
import { useAuth } from "./AuthContext";
import { database } from "../lib/firebase";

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
const defaultBudgets = {
    total: 8000,
    Food: 2200,
    Transportation: 1200,
    Education: 1800,
    Shopping: 1000,
    Entertainment: 900,
    Healthcare: 700,
    Bills: 700,
    Others: 500,
};
const defaultData = {
  transactions: sample,
  budgets: defaultBudgets,
  settings: {
    opening: 10000,
    currency: "INR",
    profile: { name: "Alex Morgan", upiId: "alex@upi", phone: "+91 98765 43210" },
    bankAccounts: [{ id: "bank-1", bank: "State Bank of India", holder: "Alex Morgan", lastFour: "4821" }],
  },
};
const asArray = (value, fallback) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return Object.values(value);
  return fallback;
};
function normalizeUserData(value) {
  return {
    transactions: asArray(value.transactions, sample),
    budgets: { ...defaultBudgets, ...(value.budgets || {}) },
    settings: { ...defaultData.settings, ...(value.settings || {}) },
  };
}

export function ExpenseProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [data, setData] = useState(defaultData);
  const dataRef = useRef(data);
  const [loadedUid, setLoadedUid] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const dataLoading = Boolean(uid && loadedUid !== uid);
  const databaseError = errorState && errorState.uid === uid ? errorState.message : "";

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    let active = true;
    if (!uid) {
      dataRef.current = defaultData;
      return () => { active = false; };
    }
    if (!database) {
      return () => { active = false; };
    }

    const userRef = ref(database, `users/${uid}`);
    const unsubscribe = onValue(userRef, (snapshot) => {
      if (!active) return;
      if (!snapshot.exists()) {
        set(userRef, defaultData).catch((error) => {
          if (active) setErrorState({ uid, message: `Could not create your account data: ${error.message}` });
        });
        dataRef.current = defaultData;
        setData(defaultData);
      } else {
        const loaded = normalizeUserData(snapshot.val());
        dataRef.current = loaded;
        setData(loaded);
      }
      setErrorState(null);
      setLoadedUid(uid);
    }, (error) => {
      if (!active) return;
      dataRef.current = defaultData;
      setData(defaultData);
      setErrorState({ uid, message: `Could not load your data: ${error.message}` });
      setLoadedUid(uid);
    });
    return () => { active = false; unsubscribe(); };
  }, [uid]);

  const updateField = useCallback((field, nextValue) => {
    const currentUid = user?.uid;
    const current = dataRef.current;
    const next = typeof nextValue === "function" ? nextValue(current[field]) : nextValue;
    const updated = { ...current, [field]: next };
    dataRef.current = updated;
    setData(updated);
    if (currentUid && database && !dataLoading) {
      const path = field === "settings" ? `users/${currentUid}/settings` : `users/${currentUid}/${field}`;
      set(ref(database, path), next).catch((error) => setErrorState({ uid: currentUid, message: `Could not save your changes: ${error.message}` }));
    }
  }, [user?.uid, dataLoading]);

  const updateSettings = useCallback((key, nextValue) => {
    updateField("settings", (settings) => ({
      ...settings,
      [key]: typeof nextValue === "function" ? nextValue(settings[key]) : nextValue,
    }));
  }, [updateField]);
  const value = useMemo(() => ({
    transactions: data.transactions,
    setTransactions: (next) => updateField("transactions", next),
    budgets: data.budgets,
    setBudgets: (next) => updateField("budgets", next),
    opening: data.settings.opening,
    setOpening: (next) => updateSettings("opening", next),
    currency: data.settings.currency,
    setCurrency: (next) => updateSettings("currency", next),
    profile: data.settings.profile,
    setProfile: (next) => updateSettings("profile", next),
    bankAccounts: asArray(data.settings.bankAccounts, []),
    setBankAccounts: (next) => updateSettings("bankAccounts", next),
    dataLoading,
    databaseError,
    restoreSampleData: () => {
      updateField("transactions", sample);
      updateField("budgets", defaultBudgets);
      updateField("settings", defaultData.settings);
    },
  }), [data, updateField, updateSettings, dataLoading, databaseError]);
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
