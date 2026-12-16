"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  useExpenses,
  money,
  expenseCategories,
  incomeCategories,
} from "../context/ExpenseContext";
import { useAuth } from "../context/AuthContext";
import ExchangeRates from "./ExchangeRates";
import ChatWidget from "./ChatWidget";

const nav = [
  ["/", "Overview", "⌂"],
  ["/transactions", "Transactions", "↕"],
  ["/budgets", "Budgets", "▤"],
  ["/analytics", "Analytics", "◔"],
  ["/settings", "Settings", "⚙"],
];
const today = new Date().toISOString().slice(0, 10);
function Icon({ children }) {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-lg text-slate-600">
      {children}
    </span>
  );
}
function Button({ children, onClick, secondary = false, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${secondary ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"}`}
    >
      {children}
    </button>
  );
}
function Card({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}
function Title({ eyebrow, title, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-indigo-500">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
      </div>
      {children}
    </div>
  );
}
function Progress({ amount, limit, color = "bg-indigo-500" }) {
  const pct = limit ? Math.min(100, (amount / limit) * 100) : 0;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
function TransactionModal({ initial, onClose }) {
  const { setTransactions } = useExpenses();
  const [error, setError] = useState("");
  const [form, setForm] = useState(
    initial || {
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
      date: today,
      description: "",
    },
  );
  function update(k, v) {
    setForm((old) => ({
      ...old,
      [k]: v,
      ...(k === "type"
        ? { category: v === "income" ? "Allowance" : "Food" }
        : {}),
    }));
  }
  function save(e) {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) {
      setError("Add a title, a positive amount and a date.");
      return;
    }
    const record = {
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
      id: initial?.id || crypto.randomUUID(),
    };
    setTransactions((list) =>
      initial
        ? list.map((t) => (t.id === initial.id ? record : t))
        : [record, ...list],
    );
    onClose();
  }
  const categories =
    form.type === "income" ? incomeCategories : expenseCategories;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={save}
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {initial ? "Edit transaction" : "Add transaction"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-slate-400"
          >
            ×
          </button>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {["expense", "income"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => update("type", type)}
              className={`rounded-lg py-2 text-sm font-semibold capitalize ${form.type === type ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500"}`}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-600 sm:col-span-2">
            Title
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-400"
              placeholder="e.g. Lunch at campus"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Amount
            <input
              type="number"
              min="1"
              step="1"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-indigo-400"
              placeholder="0"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Category
            <select
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"
            >
              {categories.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-600">
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="text-sm font-medium text-slate-600">
            Description{" "}
            <span className="font-normal text-slate-400">(optional)</span>
            <input
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5"
              placeholder="Add a note"
            />
          </label>
        </div>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button secondary onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save transaction</Button>
        </div>
      </form>
    </div>
  );
}
function TransactionRows({ rows, editable = false }) {
  const { currency, setTransactions } = useExpenses();
  const [selected, setSelected] = useState(null);
  return (
    <>
      <div className="divide-y divide-slate-100">
        {rows.map((t) => (
          <div key={t.id} className="flex items-center gap-3 py-3.5">
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${t.type === "income" ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}
            >
              {t.type === "income" ? "↙" : "↗"}
            </div>
            <button
              onClick={() => setSelected(t)}
              className="min-w-0 flex-1 text-left"
            >
              <p className="truncate text-sm font-semibold text-slate-800">
                {t.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {t.category} ·{" "}
                {new Date(`${t.date}T00:00:00`).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </p>
            </button>
            <span
              className={`text-sm font-bold ${t.type === "income" ? "text-emerald-600" : "text-slate-800"}`}
            >
              {t.type === "income" ? "+" : "−"}
              {money(t.amount, currency)}
            </span>
            {editable && (
              <div className="flex gap-1">
                <button
                  onClick={() => setSelected(t)}
                  aria-label="Edit transaction"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  ✎
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete “${t.title}”?`))
                      setTransactions((list) =>
                        list.filter((x) => x.id !== t.id),
                      );
                  }}
                  aria-label="Delete transaction"
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                >
                  ⌫
                </button>
              </div>
            )}
          </div>
        ))}
        {rows.length === 0 && (
          <div className="py-10 text-center text-sm text-slate-400">
            No transactions match. Try changing your filters.
          </div>
        )}
      </div>
      {selected && (
        <TransactionModal
          initial={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
function MonthlyBars({ rows, currency }) {
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const data = rows.filter((t) => t.date.startsWith(key));
    return {
      name: d.toLocaleDateString("en", { month: "short" }),
      income: data
        .filter((t) => t.type === "income")
        .reduce((a, t) => a + t.amount, 0),
      expense: data
        .filter((t) => t.type === "expense")
        .reduce((a, t) => a + t.amount, 0),
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  return (
    <div>
      <div className="mb-5 flex gap-4 text-xs text-slate-500">
        <span>
          <i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-indigo-500" />
          Income
        </span>
        <span>
          <i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-violet-200" />
          Expenses
        </span>
      </div>
      <div className="flex h-44 items-end justify-between gap-2 border-b border-slate-100 px-1">
        {months.map((m) => (
          <div
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            key={m.name}
          >
            <div className="flex h-[85%] w-full max-w-10 items-end justify-center gap-1">
              <div
                title={`Income ${money(m.income, currency)}`}
                className="w-1/2 rounded-t-md bg-indigo-500"
                style={{
                  height: `${Math.max(m.income ? 4 : 0, (m.income / max) * 100)}%`,
                }}
              />
              <div
                title={`Expenses ${money(m.expense, currency)}`}
                className="w-1/2 rounded-t-md bg-violet-200"
                style={{
                  height: `${Math.max(m.expense ? 4 : 0, (m.expense / max) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs text-slate-400">{m.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
const moneyActivity = [
  { id: "p1", person: "Maya Patel", direction: "received", amount: 850, date: "Today", note: "Lunch yesterday" },
  { id: "p2", person: "Rohan Mehta", direction: "sent", amount: 420, date: "Yesterday", note: "Movie tickets" },
  { id: "p3", person: "Ananya Shah", direction: "received", amount: 1200, date: "Nov 18", note: "Shared cab" },
];
function MessageModal({ person, onClose }) {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Text {person}</h2><button onClick={onClose} className="text-2xl text-slate-400" aria-label="Close">×</button></div>
        {sent ? <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">Message saved in this demo. Connect a messaging service to deliver texts.</p> : <><label className="text-sm font-medium text-slate-600">Message<textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 p-3" placeholder={`Write a message to ${person}…`} /></label><div className="mt-5 flex justify-end gap-2"><Button secondary onClick={onClose}>Cancel</Button><Button onClick={() => message.trim() && setSent(true)}>Send text</Button></div></>}
      </div>
    </div>
  );
}
function SendMoneyModal({ person, onClose, onSend }) {
  const { currency } = useExpenses();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    onSend(person, value);
    onClose();
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
      <div className="mb-5 flex items-center justify-between"><div><h2 className="text-xl font-bold">Send money</h2><p className="mt-1 text-sm text-slate-500">To {person.person}</p></div><button type="button" onClick={onClose} className="text-2xl text-slate-400" aria-label="Close">×</button></div>
      <label className="text-sm font-medium text-slate-600">Amount ({currency})<input autoFocus type="number" min="1" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-lg outline-none focus:border-indigo-400" placeholder="0" /></label>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      <div className="mt-5 flex justify-end gap-2"><Button secondary onClick={onClose}>Cancel</Button><Button type="submit">Send money</Button></div>
    </form>
  </div>;
}
function SendMoneySection({ onRequestSend, transactions }) {
  const { currency } = useExpenses();
  const [messaging, setMessaging] = useState(null);
  const sentActivity = transactions
    .filter((transaction) => transaction.description?.startsWith("Money sent to "))
    .map((transaction) => ({
      id: transaction.id,
      person: transaction.description.slice("Money sent to ".length).split(" · ")[0],
      direction: "sent",
      amount: transaction.amount,
      date: transaction.date,
      note: transaction.description.split(" · ").slice(1).join(" · ") || "Money transfer",
    }));
  const activity = [...sentActivity, ...moneyActivity];
  return <>
    <Card className="xl:col-span-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-slate-900">Send money</h2><p className="mt-1 text-xs text-slate-400">Recent money sent and received</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">Recent activity</span></div>
      <div className="divide-y divide-slate-100">{activity.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-3 py-3"><span className={`grid h-10 w-10 place-items-center rounded-full text-sm font-bold ${item.direction === "received" ? "bg-emerald-50 text-emerald-700" : "bg-violet-50 text-violet-700"}`}>{item.person.split(" ").map((part) => part[0]).join("")}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{item.person} <span className="font-normal text-slate-400">{item.direction === "received" ? "sent you money" : "you sent money"}</span></p><p className="text-xs text-slate-400">{item.note} · {item.date}</p></div><span className={`text-sm font-bold ${item.direction === "received" ? "text-emerald-600" : "text-slate-700"}`}>{item.direction === "received" ? "+" : "−"}{money(item.amount, currency)}</span><div className="flex gap-2"><button type="button" onClick={() => onRequestSend(item)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">{item.direction === "received" ? "Send back" : "Send again"}</button><button type="button" onClick={() => setMessaging(item.person)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Text</button></div></div>)}</div>
    </Card>{messaging && <MessageModal person={messaging} onClose={() => setMessaging(null)} />}
  </>;
}
function Dashboard({ openForm }) {
  const { transactions, budgets, currency, opening, setTransactions } = useExpenses();
  const [sendingTo, setSendingTo] = useState(null);
  function sendMoney(item, amount) {
    setTransactions((list) => [{ id: crypto.randomUUID(), title: `Sent to ${item.person}`, amount, type: "expense", category: "Others", date: today, description: `Money sent to ${item.person} · ${item.note}` }, ...list]);
  }
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((a, t) => a + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((a, t) => a + t.amount, 0);
  const balance = opening + income - expenses;
  const monthKey = today.slice(0, 7);
  const monthExpenses = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(monthKey))
    .reduce((a, t) => a + t.amount, 0);
  const cats = expenseCategories
    .map((c) => ({
      c,
      amount: transactions
        .filter(
          (t) =>
            t.type === "expense" &&
            t.category === c &&
            t.date.startsWith(monthKey),
        )
        .reduce((a, t) => a + t.amount, 0),
    }))
    .filter((x) => x.amount)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  return (
    <>
      <Title eyebrow="Saturday, November 22" title="Good morning, Alex 👋">
        <Button onClick={openForm}>＋ Add transaction</Button>
      </Title>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total balance", balance, "↗", "from opening balance"],
          ["Total income", income, "＋", "all recorded income"],
          ["Total expenses", expenses, "−", "all recorded expenses"],
          [
            "Net savings",
            income - expenses,
            "◈",
            `${income ? Math.round(((income - expenses) / income) * 100) : 0}% of income`,
          ],
        ].map(([label, amount, icon, hint], i) => (
          <Card key={label}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                  {money(amount, currency)}
                </p>
              </div>
              <Icon>{icon}</Icon>
            </div>
            <p className="mt-3 text-xs text-slate-400">{hint}</p>
          </Card>
        ))}
      </div>
      <div className="mb-5"><ExchangeRates balance={balance} /></div>
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Cash flow</h2>
              <p className="mt-1 text-xs text-slate-400">
                Income vs expenses · last 6 months
              </p>
            </div>
            <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
              Monthly
            </span>
          </div>
          <MonthlyBars rows={transactions} currency={currency} />
        </Card>
        <Card>
          <h2 className="font-bold text-slate-900">Spending by category</h2>
          <p className="mb-5 mt-1 text-xs text-slate-400">This month</p>
          {cats.length ? (
            cats.map(({ c, amount }, i) => (
              <div className="mb-4" key={c}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{c}</span>
                  <span className="text-slate-500">
                    {money(amount, currency)}
                  </span>
                </div>
                <Progress
                  amount={amount}
                  limit={Math.max(monthExpenses, 1)}
                  color={
                    [
                      "bg-indigo-500",
                      "bg-violet-400",
                      "bg-sky-400",
                      "bg-emerald-400",
                      "bg-amber-400",
                    ][i]
                  }
                />
              </div>
            ))
          ) : (
            <p className="py-8 text-center text-sm text-slate-400">
              Your spending breakdown will appear here.
            </p>
          )}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium">Monthly budget</span>
              <span className="text-slate-500">
                {money(monthExpenses, currency)} /{" "}
                {money(budgets.total, currency)}
              </span>
            </div>
            <Progress
              amount={monthExpenses}
              limit={budgets.total}
              color={
                monthExpenses > budgets.total ? "bg-rose-500" : "bg-indigo-500"
              }
            />
            <p className="mt-2 text-xs text-slate-400">
              {Math.round((monthExpenses / budgets.total) * 100)}% used
            </p>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Recent transactions</h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest activity
              </p>
            </div>
            <Link
              href="/transactions"
              className="text-sm font-semibold text-indigo-600"
            >
              View all →
            </Link>
          </div>
          <TransactionRows
            rows={[...transactions]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)}
          />
        </Card>
        <SendMoneySection onRequestSend={setSendingTo} transactions={transactions} />
      </div>
      {sendingTo && <SendMoneyModal person={sendingTo} onClose={() => setSendingTo(null)} onSend={sendMoney} />}
    </>
  );
}
function TransactionsPage({ openForm }) {
  const { transactions, currency } = useExpenses();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [type, setType] = useState("All types");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("newest");
  const rows = useMemo(
    () =>
      [...transactions]
        .filter(
          (t) =>
            t.title.toLowerCase().includes(search.toLowerCase()) &&
            (category === "All categories" || t.category === category) &&
            (type === "All types" || t.type === type) &&
            (!from || t.date >= from) &&
            (!to || t.date <= to),
        )
        .sort((a, b) =>
          sort === "newest"
            ? b.date.localeCompare(a.date)
            : a.date.localeCompare(b.date),
        ),
    [transactions, search, category, type, from, to, sort],
  );
  const total = rows.reduce(
    (a, t) => a + (t.type === "expense" ? -t.amount : t.amount),
    0,
  );
  return (
    <>
      <Title eyebrow="Your money, in motion" title="Transactions">
        <Button onClick={openForm}>＋ Add transaction</Button>
      </Title>
      <Card>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transactions"
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm md:col-span-2"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option>All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option>All categories</option>
            {[...expenseCategories, ...incomeCategories]
              .filter((c, i, a) => a.indexOf(c) === i)
              .map((c) => (
                <option key={c}>{c}</option>
              ))}
          </select>
          <input
            aria-label="From date"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <input
            aria-label="To date"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <p className="text-sm text-slate-500">
            {rows.length} transactions{" "}
            <span className="mx-1 text-slate-300">·</span> Net{" "}
            {money(total, currency)}
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("All categories");
              setType("All types");
              setFrom("");
              setTo("");
              setSort("newest");
            }}
            className="text-sm font-semibold text-indigo-600"
          >
            Clear filters
          </button>
        </div>
        <TransactionRows rows={rows} editable />
      </Card>
    </>
  );
}
function BudgetsPage() {
  const { transactions, budgets, setBudgets, currency } = useExpenses();
  const key = today.slice(0, 7);
  const spent = (cat) =>
    transactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.date.startsWith(key) &&
          (!cat || t.category === cat),
      )
      .reduce((a, t) => a + t.amount, 0);
  const cats = expenseCategories;
  return (
    <>
      <Title eyebrow="Stay on track" title="Monthly budgets" />
      <Card className="mb-5 border-indigo-100 bg-indigo-50/60">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="font-bold text-slate-900">
              Overall monthly spending limit
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {money(spent(), currency)} spent ·{" "}
              {money(Math.max(0, budgets.total - spent()), currency)} remaining
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            Budget{" "}
            <span className="text-lg font-bold text-slate-800">
              {money(budgets.total, currency)}
            </span>
            <input
              type="number"
              min="1"
              value={budgets.total}
              onChange={(e) =>
                setBudgets((b) => ({ ...b, total: Number(e.target.value) }))
              }
              className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
            />
          </label>
        </div>
        <div className="mt-4">
          <Progress
            amount={spent()}
            limit={budgets.total}
            color={spent() > budgets.total ? "bg-rose-500" : "bg-indigo-600"}
          />
          <p className="mt-2 text-xs font-medium text-slate-500">
            {Math.round((spent() / budgets.total) * 100)}% utilized
          </p>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {cats.map((cat) => {
          const used = spent(cat),
            limit = Number(budgets[cat] || 0),
            pct = limit ? (used / limit) * 100 : 0;
          return (
            <Card key={cat}>
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="font-bold text-slate-800">{cat}</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {money(used, currency)} spent of {money(limit, currency)}
                  </p>
                </div>
                <label className="text-xs text-slate-400">
                  Limit
                  <input
                    type="number"
                    min="0"
                    value={limit}
                    onChange={(e) =>
                      setBudgets((b) => ({
                        ...b,
                        [cat]: Number(e.target.value),
                      }))
                    }
                    className="mt-1 block w-28 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-slate-700"
                  />
                </label>
              </div>
              <Progress
                amount={used}
                limit={limit}
                color={
                  pct >= 100
                    ? "bg-rose-500"
                    : pct >= 80
                      ? "bg-amber-500"
                      : "bg-indigo-500"
                }
              />
              {pct >= 100 ? (
                <p className="mt-3 text-xs font-semibold text-rose-600">
                  Budget exceeded by {money(used - limit, currency)}
                </p>
              ) : pct >= 80 ? (
                <p className="mt-3 text-xs font-semibold text-amber-600">
                  You’ve used {Math.round(pct)}% of this budget
                </p>
              ) : (
                <p className="mt-3 text-xs text-slate-400">
                  {money(Math.max(0, limit - used), currency)} left ·{" "}
                  {Math.round(pct)}% used
                </p>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
function AnalyticsPage() {
  const { transactions, currency } = useExpenses();
  const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((a, t) => a + t.amount, 0),
    income = transactions
      .filter((t) => t.type === "income")
      .reduce((a, t) => a + t.amount, 0);
  const categories = expenseCategories
    .map((c) => ({
      c,
      v: transactions
        .filter((t) => t.type === "expense" && t.category === c)
        .reduce((a, t) => a + t.amount, 0),
    }))
    .filter((x) => x.v)
    .sort((a, b) => b.v - a.v);
  const max = categories[0]?.v || 1;
  return (
    <>
      <Title eyebrow="Patterns & insights" title="Analytics" />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {[
          ["Income recorded", income, "text-emerald-600"],
          ["Expenses recorded", expenses, "text-slate-900"],
          [
            "Savings rate",
            income
              ? `${Math.round(((income - expenses) / income) * 100)}%`
              : "0%",
            "text-indigo-600",
          ],
        ].map(([k, v, c]) => (
          <Card key={k}>
            <p className="text-sm text-slate-500">{k}</p>
            <p className={`mt-2 text-2xl font-bold ${c}`}>
              {typeof v === "number" ? money(v, currency) : v}
            </p>
          </Card>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-bold">Monthly income vs expenses</h2>
          <p className="mb-5 mt-1 text-xs text-slate-400">
            Six month cash flow overview
          </p>
          <MonthlyBars rows={transactions} currency={currency} />
        </Card>
        <Card>
          <h2 className="font-bold">Expense distribution</h2>
          <p className="mb-5 mt-1 text-xs text-slate-400">
            All recorded spending by category
          </p>
          {categories.map(({ c, v }, i) => (
            <div className="mb-4" key={c}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium">{c}</span>
                <span className="text-slate-500">
                  {money(v, currency)} · {Math.round((v / expenses) * 100)}%
                </span>
              </div>
              <Progress
                amount={v}
                limit={max}
                color={
                  [
                    "bg-indigo-500",
                    "bg-violet-400",
                    "bg-sky-400",
                    "bg-emerald-400",
                    "bg-amber-400",
                  ][i % 5]
                }
              />
            </div>
          ))}
          {!categories.length && (
            <p className="py-8 text-center text-sm text-slate-400">
              Add expenses to see your category distribution.
            </p>
          )}
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="font-bold">Monthly spending trend</h2>
          <p className="mb-4 mt-1 text-xs text-slate-400">
            Expense totals from your recorded transactions
          </p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => {
              const d = new Date();
              d.setDate(1);
              d.setMonth(d.getMonth() - (5 - i));
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
              const val = transactions
                .filter((t) => t.type === "expense" && t.date.startsWith(key))
                .reduce((a, t) => a + t.amount, 0);
              return (
                <div key={key} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">
                    {d.toLocaleDateString("en", { month: "short" })}
                  </p>
                  <p className="mt-2 text-sm font-bold">
                    {money(val, currency)}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
function SettingsPage() {
  const { restoreSampleData, opening } = useExpenses();
  const {
    setOpening,
    currency,
    setCurrency,
    setTransactions,
  } = useExpenses();
  return (
    <>
      <Title eyebrow="Make SpendWise yours" title="Settings" />
      <div className="mb-5"><ExchangeRates balance={opening} /></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">Account preferences</h2>
          <p className="mb-5 mt-1 text-sm text-slate-400">
            Set the starting balance and display currency.
          </p>
          <label className="mb-4 block text-sm font-medium text-slate-600">
            Opening balance
            <input
              type="number"
              min="0"
              value={opening}
              onChange={(e) => setOpening(Number(e.target.value))}
              className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
          <label className="block text-sm font-medium text-slate-600">
            Currency
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
              <option value="GBP">British Pound (£)</option>
            </select>
          </label>
        </Card>
        <Card>
          <h2 className="font-bold">Data & privacy</h2>
          <p className="mb-5 mt-1 text-sm leading-6 text-slate-400">
            Your data syncs to your private Firebase account. Restoring sample data replaces this account’s transactions and budgets.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              secondary
              onClick={restoreSampleData}
            >
              ↻ Restore sample data
            </Button>
            <button
              onClick={() => {
                if (confirm("Clear every transaction? This cannot be undone."))
                  setTransactions([]);
              }}
              className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
            >
              Clear all transactions
            </button>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-bold">About SpendWise</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            A student budgeting companion built with Next.js, Firebase Authentication, Realtime Database and Gemini.
          </p>
        </Card>
      </div>
    </>
  );
}
function AccountPage() {
  const { profile, setProfile, bankAccounts, setBankAccounts } = useExpenses();
  const [bank, setBank] = useState({ name: "", holder: profile.name, lastFour: "" });
  const [error, setError] = useState("");
  const [qrCode, setQrCode] = useState(null);
  useEffect(() => {
    let cancelled = false;
    if (!profile.upiId.trim()) return () => { cancelled = true; };
    const payload = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.name)}&cu=INR`;
    QRCode.toDataURL(payload, { width: 220, margin: 2 })
      .then((dataUrl) => { if (!cancelled) setQrCode({ payload, dataUrl }); })
      .catch(() => { if (!cancelled) setQrCode(null); });
    return () => { cancelled = true; };
  }, [profile.name, profile.upiId]);
  function addBank(e) {
    e.preventDefault();
    if (!bank.name.trim() || !bank.holder.trim() || !/^\d{4}$/.test(bank.lastFour)) {
      setError("Enter the bank name, account holder and last four account digits.");
      return;
    }
    setBankAccounts((accounts) => [...accounts, { ...bank, id: crypto.randomUUID() }]);
    setBank({ name: "", holder: profile.name, lastFour: "" });
    setError("");
  }
  const initials = profile.name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  return <>
    <Title eyebrow="Your profile & payment methods" title="Account details">
      <Link href="/settings" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">Manage preferences</Link>
    </Title>
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <div className="mb-5 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-700">{initials || "U"}</span><div><h2 className="font-bold">Personal details</h2><p className="text-sm text-slate-400">Update how your account appears</p></div></div>
        <label className="mb-4 block text-sm font-medium text-slate-600">Full name<input value={profile.name} onChange={(e) => setProfile((old) => ({ ...old, name: e.target.value }))} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
        <label className="mb-4 block text-sm font-medium text-slate-600">UPI ID<input value={profile.upiId} onChange={(e) => setProfile((old) => ({ ...old, upiId: e.target.value }))} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2.5" placeholder="name@bank" /></label>
        <label className="block text-sm font-medium text-slate-600">Phone number<input type="tel" value={profile.phone} onChange={(e) => setProfile((old) => ({ ...old, phone: e.target.value }))} className="mt-2 block w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
      </Card>
      <Card>
        <div className="mb-4"><h2 className="font-bold">Your UPI QR code</h2><p className="mt-1 text-sm text-slate-400">Share your UPI ID to receive money</p></div>
        <div className="mx-auto grid max-w-64 place-items-center rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center">
          {qrCode?.payload === `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(profile.name)}&cu=INR` ? <Image src={qrCode.dataUrl} alt={`UPI payment QR code for ${profile.upiId}`} width={220} height={220} unoptimized className="h-40 w-40 rounded-xl border border-slate-200 bg-white p-2" /> : <div className="grid h-40 w-40 place-items-center rounded-xl border border-slate-200 bg-white text-center text-sm text-slate-400">{profile.upiId.trim() ? "Generating your QR code…" : "Enter a UPI ID to generate your QR code"}</div>}
          <p className="mt-3 break-all text-sm font-semibold text-slate-800">{profile.upiId || "Add your UPI ID"}</p>
          <p className="mt-1 text-xs text-slate-400">Scan with a UPI app to pay this ID</p>
        </div>
      </Card>
      <Card className="lg:col-span-2">
        <div className="mb-5"><h2 className="font-bold">Bank accounts</h2><p className="mt-1 text-sm text-slate-400">Manage the accounts linked to your profile</p></div>
        <div className="mb-6 grid gap-3 sm:grid-cols-2">{bankAccounts.map((account) => <div key={account.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">▤</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{account.bank}</p><p className="text-xs text-slate-400">{account.holder} · •••• {account.lastFour}</p></div><button type="button" aria-label={`Remove ${account.bank} account`} onClick={() => setBankAccounts((accounts) => accounts.filter((item) => item.id !== account.id))} className="rounded-lg px-2 py-1 text-sm font-semibold text-rose-600 hover:bg-rose-50">Remove</button></div>)}{bankAccounts.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-400">No bank accounts added yet.</p>}</div>
        <form onSubmit={addBank} className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4 sm:items-end"><label className="text-sm font-medium text-slate-600">Bank name<input value={bank.name} onChange={(e) => setBank((old) => ({ ...old, name: e.target.value }))} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2.5" placeholder="e.g. HDFC Bank" /></label><label className="text-sm font-medium text-slate-600">Account holder<input value={bank.holder} onChange={(e) => setBank((old) => ({ ...old, holder: e.target.value }))} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label><label className="text-sm font-medium text-slate-600">Last 4 digits<input inputMode="numeric" maxLength={4} value={bank.lastFour} onChange={(e) => setBank((old) => ({ ...old, lastFour: e.target.value.replace(/\D/g, "").slice(0, 4) }))} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2.5" placeholder="1234" /></label><Button type="submit">＋ Add bank account</Button></form>
        {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      </Card>
    </div>
  </>;
}
export default function Workspace() {
  const path = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, logout, configMessage } = useAuth();
  const [modal, setModal] = useState(false);
  const { transactions, profile, dataLoading, databaseError } = useExpenses();
  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);
  if (authLoading || (user && dataLoading)) {
    return <main className="grid min-h-screen place-items-center bg-[#f7f8fc] text-sm text-slate-500">Loading your SpendWise account…</main>;
  }
  if (!user) {
    return <main className="grid min-h-screen place-items-center bg-[#f7f8fc] p-4"><section className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-7 text-center shadow-sm"><span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">S</span><h1 className="text-xl font-bold text-slate-900">Sign in to open SpendWise</h1><p className="mt-2 text-sm text-slate-500">Your transactions and budgets are available after you sign in.</p>{configMessage && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-left text-sm leading-5 text-amber-800">{configMessage}</p>}<Link href="/login" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Go to sign in</Link></section></main>;
  }
  const count = transactions.length;
  const titles = {
    "/": "Overview",
    "/transactions": "Transactions",
    "/budgets": "Budgets",
    "/analytics": "Analytics",
    "/settings": "Settings",
    "/account": "Account",
  };
  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-100 bg-white px-5 py-6 lg:flex">
        <Link href="/" className="mb-9 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">
            S
          </span>
          <span>
            <b className="block text-lg tracking-tight text-slate-900">
              SpendWise
            </b>
            <small className="text-xs text-slate-400">Student finance</small>
          </span>
        </Link>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {nav.map(([href, name, icon]) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${path === href ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
            >
              <span className="w-5 text-center text-lg">{icon}</span>
              {name}
              {name === "Transactions" && (
                <span className="ml-auto rounded-md bg-white px-2 py-0.5 text-xs text-slate-400">
                  {count}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-slate-50 p-4">
          <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-violet-100 text-violet-600">
            ✦
          </div>
          <p className="text-sm font-bold">Small steps add up</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Keep an eye on your spending and make room for what matters.
          </p>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-600 font-bold text-white">
              S
            </span>
            <b>SpendWise</b>
          </div>
          <p className="hidden text-sm text-slate-500 lg:block">
            {titles[path] || "SpendWise"}
          </p>
          <div className="ml-auto flex items-center gap-3">
            <ChatWidget />
            <Link href="/account" className="flex items-center gap-3 rounded-xl p-1.5 text-left hover:bg-slate-50" aria-label="Open account details">
              <span className="hidden text-right sm:block"><b className="block text-sm">{profile.name}</b><small className="text-xs text-slate-400">Student account</small></span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{profile.name.split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "U"}</span>
            </Link>
            <button type="button" onClick={() => logout()} className="rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100">Sign out</button>
          </div>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 lg:hidden">
          {nav.map(([href, name]) => (
            <Link
              key={href}
              href={href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${path === href ? "bg-indigo-50 text-indigo-700" : "text-slate-500"}`}
            >
              {name}
            </Link>
          ))}
        </nav>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {databaseError && <div role="alert" className="mb-5 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700">{databaseError}</div>}
          {path === "/transactions" ? (
            <TransactionsPage openForm={() => setModal(true)} />
          ) : path === "/budgets" ? (
            <BudgetsPage />
          ) : path === "/analytics" ? (
            <AnalyticsPage />
          ) : path === "/settings" ? (
            <SettingsPage />
          ) : path === "/account" ? (
            <AccountPage />
          ) : (
            <Dashboard openForm={() => setModal(true)} />
          )}
        </main>
      </div>
      {modal && <TransactionModal onClose={() => setModal(false)} />}
    </div>
  );
}
