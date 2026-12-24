export default function FoodLoader({ message, sub }: { message: string; sub?: string }) {
  return (
    <div className="overlay" role="status" aria-live="polite">
      <svg className="loader" viewBox="0 0 200 200" aria-hidden="true">
        {/* flying ingredients */}
        <g className="ing i1"><circle cx="70" cy="60" r="9" fill="#ff5d5d" /><path d="M70 51c2-5 6-6 9-5" stroke="#3ecf6e" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
        <g className="ing i2"><ellipse cx="102" cy="52" rx="7" ry="11" fill="#ff9f1c" /><path d="M102 41l-2-6m2 6l3-6" stroke="#3ecf6e" strokeWidth="3" strokeLinecap="round" /></g>
        <g className="ing i3"><circle cx="132" cy="62" r="9" fill="#a3e635" /><circle cx="129" cy="60" r="1.6" fill="#365314" /><circle cx="135" cy="64" r="1.6" fill="#365314" /></g>
        {/* steam */}
        <path className="steam s1" d="M80 98c-6-8 6-12 0-22" />
        <path className="steam s2" d="M100 98c-6-8 6-12 0-22" />
        <path className="steam s3" d="M120 98c-6-8 6-12 0-22" />
        {/* pot */}
        <g className="pot">
          <path d="M44 110h112v32a34 34 0 0 1-34 34H78a34 34 0 0 1-34-34z" fill="#f4f4f5" />
          <path d="M44 110h112v10H44z" fill="#d4d4d8" />
          <rect x="30" y="112" width="16" height="7" rx="3.5" fill="#a1a1aa" />
          <rect x="154" y="112" width="16" height="7" rx="3.5" fill="#a1a1aa" />
          <circle cx="82" cy="146" r="4.5" fill="#18181b" />
          <circle cx="118" cy="146" r="4.5" fill="#18181b" />
          <path d="M94 158q6 6 12 0" stroke="#18181b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="68" cy="156" r="6" fill="#fda4af" opacity=".7" />
          <circle cx="132" cy="156" r="6" fill="#fda4af" opacity=".7" />
        </g>
      </svg>
      <p className="overlay-title">{message}</p>
      {sub && <p className="overlay-sub">{sub}</p>}
    </div>
  );
}
