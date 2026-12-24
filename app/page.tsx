"use client";

import { useState } from "react";

type Recipe = {
  title: string;
  url: string;
  source: string;
  summary: string;
  image: string | null;
  time: string | null;
  yield: string | null;
};

export default function Home() {
  const [q, setQ] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setRecipes(data.recipes);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Recipe Search</h1>
      <form onSubmit={search} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search recipes, e.g. vegan lasagna"
          style={{ flex: 1, padding: "10px 12px", fontSize: 16, border: "1px solid #ccc", borderRadius: 8 }}
        />
        <button type="submit" disabled={loading} style={{ padding: "10px 18px", fontSize: 16, borderRadius: 8, border: 0, background: "#e4572e", color: "#fff", cursor: "pointer" }}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>
      {error && <p style={{ color: "#b00020" }}>{error}</p>}
      {searched && !error && recipes.length === 0 && <p>No recipes found.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {recipes.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noreferrer" style={{ border: "1px solid #e3e3e3", borderRadius: 12, overflow: "hidden", textDecoration: "none", color: "inherit", display: "flex", flexDirection: "column" }}>
            {r.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.image} alt="" style={{ width: "100%", height: 160, objectFit: "cover" }} />
            )}
            <div style={{ padding: 14 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>{r.title}</h3>
              <div style={{ fontSize: 12, color: "#777", marginBottom: 8 }}>
                {r.source}
                {r.time && ` · ${r.time}`}
                {r.yield && ` · ${r.yield}`}
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "#444" }}>{r.summary}</p>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}
