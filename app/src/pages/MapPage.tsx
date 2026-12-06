import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import * as maplibregl from 'maplibre-gl'
import { ensureMaplibreWorker } from '../lib/maplibreWorker'

ensureMaplibreWorker()

const SARDOBA = [68.06, 40.20] as [number, number]

export function MapPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: SARDOBA,
      zoom: 9.2,
      pitch: 0,
      bearing: 0,
      style: {
        version: 8,
        sources: {
          satellite: {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            attribution: 'Esri World Imagery',
          },
        },
        layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }],
      },
    })

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right')
    map.on('load', () => setMapReady(true))

    new maplibregl.Marker({ color: '#ef8354' })
      .setLngLat(SARDOBA)
      .setPopup(
        new maplibregl.Popup({ offset: 18 }).setHTML(
          '<strong>Sardoba Dam Breach</strong><br/>Breach: 1 May 2020<br/>CRS: EPSG:32642',
        ),
      )
      .addTo(map)

    return () => map.remove()
  }, [])

  return (
    <div
      data-testid="sardoba-map-page"
      style={{ position: 'fixed', inset: 0, background: '#10161a', color: '#edf5f3', overflow: 'hidden' }}
    >
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />

      <div
        style={{
          position: 'absolute',
          left: 18,
          top: 18,
          width: 'min(390px, calc(100vw - 36px))',
          maxHeight: 'calc(100vh - 36px)',
          overflow: 'auto',
          border: '1px solid rgba(186, 207, 201, 0.22)',
          borderRadius: 16,
          background: 'rgba(11, 17, 20, 0.94)',
          backdropFilter: 'blur(14px)',
          padding: 20,
          zIndex: 2,
        }}
      >
        <div style={{ color: '#ef8354', fontSize: 12, fontWeight: 800, letterSpacing: '0.12em' }}>
          UZSPACE · CHALLENGE 1
        </div>
        <h1 style={{ margin: '8px 0 10px', fontSize: 'clamp(28px, 5vw, 44px)', lineHeight: 0.96 }}>
          Sardoba Flood Impact
        </h1>
        <p style={{ margin: '0 0 16px', color: '#bdcbc7', lineHeight: 1.55, fontSize: 14 }}>
          Flood extent and exposed assets in the official Sardoba pilot boundary.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
          <div style={{ border: '1px solid #28383d', borderRadius: 10, padding: 10 }}>
            <small style={{ color: '#91a49f' }}>Pre-event SAR</small>
            <strong style={{ display: 'block', marginTop: 4 }}>23 Apr 2020</strong>
          </div>
          <div style={{ border: '1px solid #28383d', borderRadius: 10, padding: 10 }}>
            <small style={{ color: '#91a49f' }}>Post-event SAR</small>
            <strong style={{ display: 'block', marginTop: 4 }}>05 May 2020</strong>
          </div>
        </div>

        <div style={{ borderLeft: '3px solid #ef8354', padding: '2px 0 2px 12px', marginBottom: 14 }}>
          <strong>Map use</strong>
          <div style={{ color: '#bdcbc7', fontSize: 13, lineHeight: 1.55, marginTop: 5 }}>
            Compute in EPSG:32642. Remove permanent water. Map a directional backscatter decrease,
            then intersect cropland and OpenStreetMap roads with the pilot boundary.
          </div>
        </div>

        <a
          href="https://dataspace.copernicus.eu/"
          target="_blank"
          rel="noreferrer"
          style={{ display: 'block', color: '#8edbbd', fontWeight: 700, marginBottom: 8 }}
        >
          Copernicus Data Space Ecosystem →
        </a>
        <a
          href="https://scihub.copernicus.eu/"
          target="_blank"
          rel="noreferrer"
          style={{ display: 'block', color: '#8edbbd', fontWeight: 700 }}
        >
          Copernicus Sentinel data access →
        </a>

        {!mapReady && (
          <div style={{ marginTop: 12, color: '#91a49f', fontSize: 12 }}>Loading satellite map…</div>
        )}
      </div>
    </div>
  )
}
