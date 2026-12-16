"use client";

import { useEffect, useState } from "react";
import { money, useExpenses } from "../context/ExpenseContext";

const displayCurrencies = ["USD", "EUR", "GBP", "INR"];

export default function ExchangeRates({ balance = 0 }) {
  const { currency } = useExpenses();
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(currency)}`,
      { signal: controller.signal },
    )
      .then((response) => {
        if (!response.ok) throw new Error("Exchange rates are temporarily unavailable.");
        return response.json();
      })
      .then((data) => {
        if (!data?.rates || !Object.keys(data.rates).length) throw new Error("No exchange rates were returned.");
        setResult({ currency, rates: data.rates, date: data.date, error: "" });
      })
      .catch((error) => {
        if (error.name !== "AbortError") setResult({ currency, rates: null, error: error.message || "Could not load exchange rates." });
      });
    return () => controller.abort();
  }, [currency, retry]);

  const current = result?.currency === currency ? result : null;
  return <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="font-bold text-slate-900">Live exchange rates</h2><p className="mt-1 text-xs text-slate-400">Based on {currency} · Frankfurter</p></div>{current?.date && <span className="text-xs text-slate-400">{current.date}</span>}</div>
    {!current ? <p role="status" className="py-3 text-sm text-slate-400">Loading exchange rates…</p> : current.error ? <div className="rounded-xl bg-rose-50 p-3"><p role="alert" className="text-sm text-rose-700">{current.error}</p><button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-2 text-sm font-semibold text-indigo-700">Retry</button></div> : <>
      <div className="grid grid-cols-2 gap-3">{displayCurrencies.filter((code) => code !== currency && current.rates[code]).map((code) => <div key={code} className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-400">1 {currency} = {current.rates[code].toLocaleString(undefined, { maximumFractionDigits: 4 })} {code}</p><p className="mt-1 text-sm font-bold text-slate-800">{money(balance * current.rates[code], code)} <span className="text-xs font-normal text-slate-400">balance</span></p></div>)}</div>
      {displayCurrencies.filter((code) => code !== currency && current.rates[code]).length === 0 && <p className="text-sm text-slate-400">No alternate currencies are available right now.</p>}
    </>}</section>;
}
