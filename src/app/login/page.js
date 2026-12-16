"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, configMessage, signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (!loading && user) router.replace("/"); }, [loading, user, router]);

  async function submit(event) {
    event.preventDefault();
    setWorking(true);
    setError("");
    try {
      await (mode === "login" ? signIn(email, password) : signUp(email, password));
      router.replace("/");
    } catch (authError) {
      setError(authError.message || "Authentication failed. Please try again.");
    } finally {
      setWorking(false);
    }
  }
  async function googleLogin() {
    setWorking(true);
    setError("");
    try { await signInWithGoogle(); router.replace("/"); }
    catch (authError) { setError(authError.message || "Google sign-in failed. Please try again."); }
    finally { setWorking(false); }
  }

  return <main className="grid min-h-screen place-items-center bg-[#f7f8fc] p-4">
    <section className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
      <Link href="/login" className="mb-8 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-600 font-bold text-white">S</span><span><b className="block text-lg text-slate-900">SpendWise</b><small className="text-xs text-slate-400">Student finance</small></span></Link>
      <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-indigo-500">Your money workspace</p>
      <h1 className="text-2xl font-bold text-slate-900">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-sm text-slate-500">Sign in to access your private transactions and budgets.</p>
      {configMessage && <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-800">{configMessage}</p>}
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-600">Email<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
        <label className="block text-sm font-medium text-slate-600">Password<input required minLength={6} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        <button disabled={working || loading || Boolean(configMessage)} className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{working ? "Please wait…" : mode === "login" ? "Sign in with email" : "Create account"}</button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-100" />or<span className="h-px flex-1 bg-slate-100" /></div>
      <button type="button" disabled={working || Boolean(configMessage)} onClick={googleLogin} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Continue with Google</button>
      <p className="mt-6 text-center text-sm text-slate-500">{mode === "login" ? "New to SpendWise?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} className="font-semibold text-indigo-600">{mode === "login" ? "Create account" : "Sign in"}</button></p>
    </section>
  </main>;
}
