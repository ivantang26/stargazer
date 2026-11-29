/**
 * The night field's marks: a few star points of two magnitudes and two
 * hairline orbital arcs — survey geometry, not decoration piles. All marks
 * sit right of the text column (x ≥ 850 in the 1200×520 field), so the
 * headline never collides with them at any breakpoint; on phones the crop
 * takes the marks and leaves the quiet field. Purely presentational; hidden
 * from the accessibility tree.
 */
export function StarField({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      {/* hairline orbital arcs, swung clear of the text column */}
      <ellipse cx="1060" cy="110" rx="340" ry="140" stroke="currentColor" strokeWidth="1" opacity="0.18" transform="rotate(-24 1060 110)" />
      <ellipse cx="1060" cy="110" rx="260" ry="100" stroke="currentColor" strokeWidth="1" opacity="0.12" transform="rotate(-24 1060 110)" />
      {/* round points, second magnitude */}
      <circle cx="872" cy="140" r="1.4" fill="currentColor" opacity="0.7" />
      <circle cx="952" cy="300" r="1.3" fill="currentColor" opacity="0.6" />
      <circle cx="1035" cy="122" r="1.5" fill="currentColor" opacity="0.8" />
      <circle cx="1105" cy="220" r="1.2" fill="currentColor" opacity="0.5" />
      <circle cx="1160" cy="380" r="1.4" fill="currentColor" opacity="0.65" />
      <circle cx="900" cy="430" r="1.2" fill="currentColor" opacity="0.45" />
      <circle cx="1190" cy="140" r="1.2" fill="currentColor" opacity="0.5" />
      <circle cx="985" cy="390" r="1.3" fill="currentColor" opacity="0.55" />
      <circle cx="1130" cy="440" r="1.2" fill="currentColor" opacity="0.45" />
      {/* first-magnitude marks: four-point stars */}
      <path d="M1040 170l2.6 8.4 8.4 2.6-8.4 2.6-2.6 8.4-2.6-8.4-8.4-2.6 8.4-2.6z" fill="currentColor" opacity="0.9" />
      <path d="M1148 292l2.2 7.2 7.2 2.2-7.2 2.2-2.2 7.2-2.2-7.2-7.2-2.2 7.2-2.2z" fill="currentColor" opacity="0.8" />
      <path d="M936 126l1.9 6.2 6.2 1.9-6.2 1.9-1.9 6.2-1.9-6.2-6.2-1.9 6.2-1.9z" fill="currentColor" opacity="0.75" />
    </svg>
  );
}
