import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import * as maplibregl from 'maplibre-gl'
import area from '@turf/area'
import { ensureMaplibreWorker } from '../lib/maplibreWorker'

ensureMaplibreWorker()

const SARDOBA = [68.06, 40.20] as [number, number]

export function MapPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [points, setPoints] = useState<[number, number][]>([])
  const [selectedAreaHa, setSelectedAreaHa] = useState<number | null>(null)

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

    mapRef.current = map
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right')
    map.on('load', () => {
      setMapReady(true)
      map.addSource('selected-area', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'selected-area-fill',
        type: 'fill',
        source: 'selected-area',
        paint: { 'fill-color': '#ef8354', 'fill-opacity': 0.24 },
      })
      map.addLayer({
        id: 'selected-area-line',
        type: 'line',
        source: 'selected-area',
        paint: { 'line-color': '#ffc2a8', 'line-width': 3 },
      })
    })

    new maplibregl.Marker({ color: '#ef8354' })
      .setLngLat(SARDOBA)
      .setPopup(
        new maplibregl.Popup({ offset: 18 }).setHTML(
          '<strong>Sardoba Dam Breach</strong><br/>Breach: 1 May 2020<br/>CRS: EPSG:32642',
        ),
      )
      .addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    const coordinates =
      points.length >= 3
        ? [...points, points[0]]
        : points

    const polygon: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features:
        points.length >= 3
          ? [{
              type: 'Feature',
              properties: {},
              geometry: { type: 'Polygon', coordinates: [coordinates] },
            }]
          : [],
    }
    const source = map.getSource('selected-area') as maplibregl.GeoJSONSource | undefined
    source?.setData(polygon)
  }, [points])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const handleClick = (event: maplibregl.MapMouseEvent) => {
      if (!drawing) return
      setPoints(previous => [...previous, [event.lngLat.lng, event.lngLat.lat]])
    }

    map.on('click', handleClick)
    return () => {
      map.off('click', handleClick)
    }
  }, [drawing])

  const startDrawing = () => {
    setPoints([])
    setSelectedAreaHa(null)
    setDrawing(true)
  }

  const finishDrawing = () => {
    if (points.length < 3) return
    const ring = [...points, points[0]]
    const polygon: GeoJSON.Feature = {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [ring] },
    }
    setSelectedAreaHa(area(polygon) / 10_000)
    setDrawing(false)
  }

  const cancelDrawing = () => {
    setPoints([])
    setSelectedAreaHa(null)
    setDrawing(false)
  }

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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {!drawing ? (
            <button type="button" onClick={startDrawing} style={{ border: 0, borderRadius: 8, background: '#ef8354', color: '#160d09', padding: '9px 12px', fontWeight: 800 }}>
              Draw area
            </button>
          ) : (
            <>
              <button type="button" onClick={finishDrawing} disabled={points.length < 3} style={{ border: 0, borderRadius: 8, background: '#8edbbd', color: '#09130f', padding: '9px 12px', fontWeight: 800 }}>
                Finish area
              </button>
              <button type="button" onClick={cancelDrawing} style={{ border: '1px solid #597067', borderRadius: 8, background: 'transparent', color: '#dfe9e6', padding: '9px 12px', fontWeight: 700 }}>
                Cancel
              </button>
            </>
          )}
        </div>

        {drawing && (
          <div style={{ color: '#ffc2a8', fontSize: 13, marginBottom: 10 }}>
            Click on the map to add points · {points.length} selected
          </div>
        )}
        {selectedAreaHa !== null && (
          <div style={{ border: '1px solid #5d776f', borderRadius: 10, padding: 10, marginBottom: 10, background: 'rgba(142, 219, 189, 0.08)' }}>
            <strong>Selected area</strong>
            <div style={{ marginTop: 4, fontSize: 20 }}>{selectedAreaHa.toFixed(2)} ha</div>
            <small style={{ color: '#91a49f' }}>Geometry area estimate; final metrics require the supplied pack.</small>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 14, fontSize: 12 }}>
          {['Flood extent', 'Cropland', 'Roads', 'Permanent water', 'Priority locations'].map(label => (
            <div key={label} style={{ border: '1px solid #28383d', borderRadius: 8, padding: '7px 8px', color: '#cbd8d5' }}>
              {label}
            </div>
          ))}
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
