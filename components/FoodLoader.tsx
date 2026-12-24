import type { CSSProperties } from "react";

const ICONS = ["🍕", "🥑", "🍓", "🥕", "🍳", "🧀"];

export default function FoodLoader({ message, sub }: { message: string; sub?: string }) {
  return (
    <div className="overlay" role="status" aria-live="polite">
      <div className="orbit" aria-hidden="true">
        <span className="hub">🍽️</span>
        {ICONS.map((icon, i) => (
          <span
            key={icon}
            className="fly"
            style={{ "--a": `${i * 60 - 90}deg`, "--d": `${i * 0.15}s` } as CSSProperties}
          >
            {icon}
          </span>
        ))}
      </div>
      <p className="overlay-title">{message}</p>
      {sub && <p className="overlay-sub">{sub}</p>}
    </div>
  );
}
