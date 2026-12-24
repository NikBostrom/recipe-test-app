import { NextRequest, NextResponse } from "next/server";

type GoogleItem = {
  title: string;
  link: string;
  displayLink: string;
  snippet?: string;
  pagemap?: {
    cse_image?: { src?: string }[];
    recipe?: { totaltime?: string; recipeyield?: string; preptime?: string }[];
  };
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ recipes: [] });

  const key = process.env.GOOGLE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  if (!key || !cx) {
    return NextResponse.json(
      { error: "Search is not configured: set GOOGLE_API_KEY and GOOGLE_CSE_ID." },
      { status: 500 }
    );
  }

  const url = new URL("https://www.googleapis.com/customsearch/v1");
  url.searchParams.set("key", key);
  url.searchParams.set("cx", cx);
  url.searchParams.set("num", "10");
  url.searchParams.set("q", `${q} recipe`);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    return NextResponse.json({ error: `Google search failed (${res.status})` }, { status: 502 });
  }
  const data = await res.json();
  const recipes = ((data.items ?? []) as GoogleItem[]).map((i) => ({
    title: i.title,
    url: i.link,
    source: i.displayLink,
    summary: i.snippet?.replace(/\s+/g, " ") ?? "",
    image: i.pagemap?.cse_image?.[0]?.src ?? null,
    time: i.pagemap?.recipe?.[0]?.totaltime ?? null,
    yield: i.pagemap?.recipe?.[0]?.recipeyield ?? null,
  }));
  return NextResponse.json({ recipes });
}
