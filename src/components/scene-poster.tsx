/**
 * The scene's static poster — the matching composition of the WebGL hero
 * (faceted metallic star core, thin orbital rings, four service satellites,
 * sparse survey points) drawn in pure SVG. It is the pre-load placeholder,
 * the reduced-motion rendering, and the fallback for failed, timed-out, or
 * blocked WebGL — the hero never shows a blank box. Decorative only:
 * aria-hidden, right of the text column at every breakpoint.
 */
export default function ScenePoster({
  className = "",
  selected = 0,
}: {
  className?: string;
  selected?: number;
}) {
  // Core center + the three ring ellipses (rx, ry from a −0.5rad tilt).
  const cx = 830;
  const cy = 268;
  const rings = [
    { rx: 158, ry: 72, opacity: 0.3, ice: false },
    { rx: 218, ry: 99, opacity: 0.24, ice: true },
    { rx: 284, ry: 129, opacity: 0.18, ice: false },
  ];
  // The four service satellites, one per orbit slot.
  const sats = [
    { ring: 0, a: 0.6, size: 7 },
    { ring: 1, a: 2.4, size: 8.5 },
    { ring: 2, a: 4.4, size: 10 },
    { ring: 1, a: 5.6, size: 7.5 },
  ];
  const points: Array<[number, number, number]> = [
    [534, 96, 0.5], [976, 60, 0.65], [1128, 148, 0.5], [1010, 210, 0.7],
    [1156, 320, 0.45], [936, 400, 0.55], [1064, 448, 0.4], [884, 96, 0.4],
    [640, 428, 0.4], [1180, 90, 0.5], [1232, 246, 0.35], [568, 320, 0.35],
    [724, 470, 0.35], [990, 468, 0.45], [1130, 402, 0.5],
  ];
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <radialGradient id="sg-poster-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a595f8" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#a595f8" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#a595f8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sg-poster-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#39404f" />
          <stop offset="45%" stopColor="#1c212c" />
          <stop offset="100%" stopColor="#10131a" />
        </linearGradient>
      </defs>

      <circle cx={cx} cy={cy} r="230" fill="url(#sg-poster-glow)" />

      {/* orbital rings */}
      {rings.map((r, i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy}
          rx={r.rx}
          ry={r.ry}
          stroke={r.ice ? "#7cc4f8" : "#a595f8"}
          strokeOpacity={r.opacity}
          strokeWidth="1"
          transform={`rotate(-18 ${cx} ${cy})`}
        />
      ))}

      {/* faceted metallic star core */}
      <g transform={`rotate(-12 ${cx} ${cy})`}>
        <polygon
          points={`${cx - 62},${cy - 34} ${cx - 38},${cy - 78} ${cx + 14},${cy - 88} ${cx + 62},${cy - 52} ${cx + 70},${cy + 6} ${cx + 44},${cy + 62} ${cx - 12},${cy + 82} ${cx - 58},${cy + 48}`}
          fill="url(#sg-poster-metal)"
          stroke="#a595f8"
          strokeOpacity="0.4"
        />
        {/* facet lines */}
        <g stroke="#a595f8" strokeOpacity="0.22" strokeWidth="1">
          <path d={`M${cx - 62} ${cy - 34}L${cx - 6} ${cy - 12}L${cx + 62} ${cy - 52}`} />
          <path d={`M${cx - 38} ${cy - 78}L${cx - 6} ${cy - 12}L${cx + 14} ${cy - 88}`} />
          <path d={`M${cx - 6} ${cy - 12}L${cx + 70} ${cy + 6}`} />
          <path d={`M${cx - 6} ${cy - 12}L${cx + 44} ${cy + 62}`} />
          <path d={`M${cx - 6} ${cy - 12}L${cx - 58} ${cy + 48}`} />
          <path d={`M${cx - 6} ${cy - 12}L${cx - 12} ${cy + 82}`} />
        </g>
        {/* the lit facet */}
        <polygon
          points={`${cx - 62},${cy - 34} ${cx - 6},${cy - 12} ${cx - 58},${cy + 48}`}
          fill="#7cc4f8"
          fillOpacity="0.1"
        />
      </g>

      {/* sparse survey points */}
      {points.map(([x, y, o], i) => (
        <circle key={i} cx={x} cy={y} r={o > 0.55 ? 1.6 : 1.2} fill="#e9ecf4" opacity={o} />
      ))}
      <path d="M1132 96l2.4 7.8 7.8 2.4-7.8 2.4-2.4 7.8-2.4-7.8-7.8-2.4 7.8-2.4z" fill="#e9ecf4" opacity="0.85" />
      <path d="M620 160l1.9 6.2 6.2 1.9-6.2 1.9-1.9 6.2-1.9-6.2-6.2-1.9 6.2-1.9z" fill="#e9ecf4" opacity="0.6" />

      {/* service satellites — the selected one lit violet, the rest steel */}
      {sats.map((s, i) => {
        const ring = rings[s.ring];
        const x = cx + ring.rx * Math.cos(s.a);
        const y = cy + ring.ry * Math.sin(s.a);
        const lit = i === selected;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(-18)`}>
            <rect
              x={-s.size / 2}
              y={-s.size / 2}
              width={s.size}
              height={s.size}
              transform="rotate(45)"
              fill={lit ? "#a595f8" : "#3a4150"}
              stroke={lit ? "#bcaefb" : "#7cc4f8"}
              strokeOpacity={lit ? 0.9 : 0.45}
              strokeWidth="1"
            />
            {lit && (
              <rect
                x={-s.size}
                y={-s.size}
                width={s.size * 2}
                height={s.size * 2}
                transform="rotate(45)"
                fill="#a595f8"
                fillOpacity="0.12"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
