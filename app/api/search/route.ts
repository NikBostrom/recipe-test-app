import { NextRequest, NextResponse } from "next/server";

type BraveResult = {
  title: string;
  url: string;
  description?: string;
  meta_url?: { hostname?: string };
  profile?: { name?: string };
  thumbnail?: { src?: string };
  recipe?: { time?: string; servings?: string | number };
};

const strip = (s = "") =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ recipes: [] });

  const key = process.env.BRAVE_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Search is not configured: set BRAVE_API_KEY." },
      { status: 500 }
    );
  }

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", `${q} recipe`);
  url.searchParams.set("count", "10");

  const res = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/json", "X-Subscription-Token": key },
  });
  if (!res.ok) {
    return NextResponse.json({ error: `Brave search failed (${res.status})` }, { status: 502 });
  }
  const data = await res.json();
  const recipes = ((data.web?.results ?? []) as BraveResult[]).slice(0, 10).map((r) => ({
    title: strip(r.title),
    url: r.url,
    source: r.profile?.name ?? r.meta_url?.hostname ?? new URL(r.url).hostname,
    summary: strip(r.description),
    image: r.thumbnail?.src ?? null,
    time: r.recipe?.time ?? null,
    yield: r.recipe?.servings != null ? `${r.recipe.servings} servings` : null,
  }));
  return NextResponse.json({ recipes });
}
