"use client";

import { useEffect, useRef, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import FoodLoader from "./FoodLoader";
import RecipeCard from "./RecipeCard";
import { useStored } from "@/lib/useStored";
import type { Recipe } from "@/lib/types";

const MAX_HISTORY = 25;
const SUGGESTIONS = ["Cabbage soup", "Vegan lasagna", "Chicken tikka masala", "Sourdough bread", "Shakshuka"];

type Tab = "search" | "saved";
type Busy = null | { mode: "in" | "out"; provider?: string };

export default function App() {
  const { data: session, status } = useSession();
  const uid = session?.user?.email ?? "guest";

  const [history, setHistory, historyReady] = useStored<string[]>(`rs:${uid}:history`, []);
  const [favs, setFavs, favsReady] = useStored<Recipe[]>(`rs:${uid}:favs`, []);

  const [tab, setTab] = useState<Tab>("search");
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Recipe[]>([]); // never persisted
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [providers, setProviders] = useState<Record<string, unknown> | null>(null);
  const [notice, setNotice] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setDropdown(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (!loginOpen) return;
    fetch("/api/auth/providers").then((r) => r.json()).then(setProviders).catch(() => setProviders({}));
  }, [loginOpen]);

  async function runSearch(term: string) {
    const query = term.trim();
    if (!query) return;
    setQ(query);
    setTab("search");
    setDropdown(false);
    setLoading(true);
    setError("");
    // keep only the query text: newest first, de-duplicated, capped at 25
    setHistory((h) => [query, ...h.filter((x) => x.toLowerCase() !== query.toLowerCase())].slice(0, MAX_HISTORY));
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setResults(data.recipes);
      setSearched(true);
    } catch (e) {
      setResults([]);
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  const isSaved = (url: string) => favs.some((f) => f.url === url);
  const toggleFav = (r: Recipe) =>
    setFavs((f) => (f.some((x) => x.url === r.url) ? f.filter((x) => x.url !== r.url) : [r, ...f]));

  function login(provider: "google" | "apple") {
    if (!providers || !(provider in providers)) {
      setNotice(`${provider === "google" ? "Google" : "Apple"} sign-in isn't configured yet.`);
      return;
    }
    setLoginOpen(false);
    setBusy({ mode: "in", provider });
    setTimeout(() => signIn(provider, { callbackUrl: "/" }), 1400);
  }

  function logout() {
    setBusy({ mode: "out" });
    setTimeout(() => signOut({ callbackUrl: "/" }), 1400);
  }

  const shownHistory = history.filter((h) => h.toLowerCase().includes(q.trim().toLowerCase()));
  const user = session?.user;

  return (
    <>
      <header className="nav">
        <div className="nav-in">
          <div className="logo"><span className="logo-mark">▲</span> Recipes</div>
          <nav className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === "search"} className={tab === "search" ? "active" : ""} onClick={() => setTab("search")}>Search</button>
            <button role="tab" aria-selected={tab === "saved"} className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>
              Saved{favsReady && favs.length > 0 && <span className="count">{favs.length}</span>}
            </button>
          </nav>
          <div className="auth">
            {status === "loading" ? null : user ? (
              <>
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="avatar" src={user.image} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span className="avatar fallback">{(user.name ?? user.email ?? "?")[0].toUpperCase()}</span>
                )}
                <button className="btn ghost" onClick={logout}>Sign out</button>
              </>
            ) : (
              <button className="btn solid" onClick={() => { setNotice(""); setLoginOpen(true); }}>Sign in</button>
            )}
          </div>
        </div>
      </header>

      <main className="wrap">
        {tab === "search" ? (
          <>
            {!searched && !loading && (
              <section className="hero">
                <h1>Find your next <span className="grad">favorite meal</span></h1>
                <p>Search the web for recipes. Star the ones worth cooking again.</p>
              </section>
            )}

            <div className="search" ref={boxRef}>
              <form onSubmit={(e) => { e.preventDefault(); runSearch(q); }}>
                <svg className="s-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
                <input
                  value={q}
                  onChange={(e) => { setQ(e.target.value); setDropdown(true); }}
                  onFocus={() => setDropdown(true)}
                  placeholder="Search recipes, e.g. vegan lasagna"
                  autoComplete="off"
                  aria-label="Search recipes"
                />
                <button type="submit" className="btn solid" disabled={loading}>{loading ? "Searching…" : "Search"}</button>
              </form>
              {dropdown && historyReady && shownHistory.length > 0 && (
                <div className="dropdown">
                  <div className="dd-head">
                    <span>Recent searches</span>
                    <button type="button" onClick={() => { setHistory(() => []); setDropdown(false); }}>Clear all</button>
                  </div>
                  <ul>
                    {shownHistory.map((h) => (
                      <li key={h}>
                        <button type="button" className="dd-item" onClick={() => runSearch(h)}>
                          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                          {h}
                        </button>
                        <button type="button" className="dd-x" aria-label={`Remove ${h}`} onClick={() => setHistory((x) => x.filter((y) => y !== h))}>×</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {!searched && !loading && (
              <div className="suggest">
                {SUGGESTIONS.map((s) => <button key={s} className="pill" onClick={() => runSearch(s)}>{s}</button>)}
              </div>
            )}

            {error && <p className="error">{error}</p>}
            {searched && !error && !loading && results.length === 0 && <p className="empty">No recipes found. Try another search.</p>}

            {loading ? (
              <div className="grid">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="skel" style={{ height: 200 + ((i * 53) % 120) }} />)}</div>
            ) : (
              <div className="grid">
                {results.map((r) => <RecipeCard key={r.url} recipe={r} saved={isSaved(r.url)} onToggle={() => toggleFav(r)} />)}
              </div>
            )}
          </>
        ) : (
          <>
            <section className="hero small">
              <h1>Saved recipes</h1>
              <p>{user ? `Saved to this browser for ${user.name ?? user.email}.` : "Saved to this browser. Sign in to keep a separate list per account."}</p>
            </section>
            {favsReady && favs.length === 0 ? (
              <div className="empty-box">
                <div style={{ fontSize: 44 }}>⭐</div>
                <p>No saved recipes yet.</p>
                <button className="btn solid" onClick={() => setTab("search")}>Find recipes</button>
              </div>
            ) : (
              <div className="grid">
                {favs.map((r) => <RecipeCard key={r.url} recipe={r} saved onToggle={() => toggleFav(r)} />)}
              </div>
            )}
          </>
        )}
      </main>

      {loginOpen && (
        <div className="modal-bg" onClick={() => setLoginOpen(false)}>
          <div className="modal" role="dialog" aria-label="Sign in" onClick={(e) => e.stopPropagation()}>
            <div className="logo-mark big">▲</div>
            <h2>Welcome to Recipes</h2>
            <p>Sign in to keep your searches and saved recipes with your account.</p>
            <button className="oauth" onClick={() => login("google")}>
              <svg viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
              Continue with Google
            </button>
            <button className="oauth" onClick={() => login("apple")}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.8 3-.8s1.800.8 3 .7c1.300 0 2.100-1.100 2.800-2.200.9-1.300 1.300-2.500 1.300-2.600 0 0-2.500-1-2.500-3.600zM14.200 5.500c.6-.8 1.100-1.900.9-3-.9 0-2.100.6-2.700 1.400-.6.700-1.100 1.800-.9 2.900 1 .1 2.100-.5 2.700-1.300z" /></svg>
              Continue with Apple
            </button>
            {notice && <p className="notice">{notice}</p>}
          </div>
        </div>
      )}

      {busy?.mode === "in" && <FoodLoader message="Cooking up your account…" sub={`Signing in with ${busy.provider === "apple" ? "Apple" : "Google"}`} />}
      {busy?.mode === "out" && <FoodLoader message="Cleaning up the kitchen…" sub="Signing you out" />}
    </>
  );
}
