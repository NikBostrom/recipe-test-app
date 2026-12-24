import { ImageResponse } from "next/og";

export const alt = "Recipes – search & save your favorite meals";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#000", color: "#fff" }}>
        <div style={{ display: "flex", width: 96, height: 96, borderRadius: 26, alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#ff5a36,#ff9f1c)", fontSize: 48 }}>▲</div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 40, letterSpacing: -3 }}>Find your next favorite meal</div>
        <div style={{ fontSize: 38, color: "#8f8f8f", marginTop: 24 }}>Search recipes from around the web and save the ones you love.</div>
      </div>
    ),
    size
  );
}
