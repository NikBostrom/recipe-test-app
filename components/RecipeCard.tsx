import type { Recipe } from "@/lib/types";

const GRADS = [
  ["#ff9a8b", "#ff6a88"], ["#f6d365", "#fda085"], ["#a1c4fd", "#c2e9fb"],
  ["#84fab0", "#8fd3f4"], ["#fbc2eb", "#a6c1ee"], ["#fccb90", "#d57eeb"],
];
const EMOJI = ["🍲", "🥘", "🥗", "🍝", "🥕", "🍳", "🥑", "🍜"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function RecipeCard({
  recipe, saved, onToggle,
}: { recipe: Recipe; saved: boolean; onToggle: () => void }) {
  const h = hash(recipe.url);
  const [a, b] = GRADS[h % GRADS.length];
  return (
    <article className="card">
      <a href={recipe.url} target="_blank" rel="noreferrer" className="card-link">
        {recipe.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="card-img" src={recipe.image} alt="" loading="lazy" />
        ) : (
          <div className="card-ph" style={{ background: `linear-gradient(135deg, ${a}, ${b})`, height: 120 + (h % 3) * 30 }}>
            <span>{EMOJI[h % EMOJI.length]}</span>
          </div>
        )}
        <div className="card-body">
          <h3>{recipe.title}</h3>
          {recipe.summary && <p>{recipe.summary}</p>}
          <div className="meta">
            <span className="chip">{recipe.source}</span>
            {recipe.time && <span className="chip">⏱ {recipe.time}</span>}
            {recipe.yield && <span className="chip">{recipe.yield}</span>}
          </div>
        </div>
      </a>
      <button
        className={`star ${saved ? "on" : ""}`}
        onClick={onToggle}
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved" : "Save recipe"}
        title={saved ? "Remove from saved" : "Save recipe"}
      >
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" />
        </svg>
      </button>
    </article>
  );
}
