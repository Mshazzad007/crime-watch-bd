import '../../styles/map-backdrop.css'

/**
 * BangladeshMapBackdrop
 * Authentic cartographic watermark background featuring the map of Bangladesh,
 * division boundaries, geographic coordinate grid, and civic radar nodes.
 */
export default function BangladeshMapBackdrop() {
  return (
    <div className="bd-map-backdrop" aria-hidden="true">
      {/* Soft ambient lighting layers */}
      <div className="bd-map-glow-emerald" />
      <div className="bd-map-glow-navy" />
      <div className="bd-map-grid-pattern" />

      {/* Main Vector Cartographic Map */}
      <div className="bd-map-svg-wrap">
        <img
          src="/bangladesh-map-backdrop.svg?v=2"
          alt=""
          className="bd-map-svg"
          loading="eager"
          decoding="async"
        />
      </div>
    </div>
  )
}

