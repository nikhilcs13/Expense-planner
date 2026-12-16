"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { money, useExpenses } from "../context/ExpenseContext";

export default function ChatWidget() {
  const { transactions, budgets, currency, opening } = useExpenses();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(event) {
    event.preventDefault();
    const content = question.trim();
    if (!content || loading) return;
    const history = [...messages, { role: "user", content }];
    setMessages(history);
    setQuestion("");
    setLoading(true);
    setError("");
    const totalIncome = transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalExpenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: content,
          messages: messages.slice(-10),
          context: {
            currency,
            openingBalance: opening,
            totalIncome,
            totalExpenses,
            netSavings: totalIncome - totalExpenses,
            currentBalance: opening + totalIncome - totalExpenses,
            budgets,
            transactions: transactions
              .slice(0, 100)
              .map(({ title, amount, type, category, date, description }) => ({
                title,
                amount,
                type,
                category,
                date,
                description,
              })),
          },
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "The assistant could not respond.");
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer },
      ]);
    } catch (sendError) {
      setError(
        sendError.message || "Could not reach the assistant. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          open ? "Close SpendWise assistant" : "Open SpendWise assistant"
        }
        className="grid h-9 w-9 place-items-center rounded-full bg-indigo-50 font-bold text-indigo-700 hover:bg-indigo-100"
      >
        ✦
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <section
            className="fixed bottom-4 right-4 z-40 flex h-[min(540px,calc(100dvh-2rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            aria-label="SpendWise assistant"
          >
            <header className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
              <div>
                <h2 className="font-bold">SpendWise assistant</h2>
                <p className="text-xs text-indigo-100">
                  Ask about your spending and budgets
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="text-xl"
              >
                ×
              </button>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && (
                <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">
                  Try asking “How much did I spend on food?” or “How can I stay
                  within my budget?”
                </p>
              )}
              {messages.map((message, index) => (
                <div
                  key={`${index}-${message.role}`}
                  className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-5 ${message.role === "user" ? "ml-auto bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
                >
                  {message.content}
                </div>
              ))}
              {loading && (
                <p role="status" className="text-sm text-slate-400">
                  Thinking…
                </p>
              )}
              {error && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                  <button
                    type="button"
                    onClick={() => setError("")}
                    className="ml-2 font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
            <form
              onSubmit={send}
              className="flex gap-2 border-t border-slate-100 p-3"
            >
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about your finances…"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                disabled={loading || !question.trim()}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                Send
              </button>
            </form>
            <p className="px-3 pb-2 text-[10px] text-slate-400">
              Your expense summary is shared with Gemini to answer.
            </p>
          </section>,
          document.body,
        )}
    </>
  );
}
