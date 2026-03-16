export default function GrainOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[998] opacity-[0.03]"
      style={{ animation: 'grain 8s steps(10) infinite' }}
    >
      <svg width="100%" height="100%">
        <filter id="grain-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="300%" height="300%" filter="url(#grain-filter)" />
      </svg>
    </div>
  )
}
