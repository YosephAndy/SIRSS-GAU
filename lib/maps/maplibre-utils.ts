import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

export const MAP_CENTER = { lat: -13.5250, lng: -71.9700 }
export const MAP_ZOOM = 13

const DEFAULT_STYLE: maplibregl.Style = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: [
        'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles',
      type: 'raster',
      source: 'osm',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
}

export function createMap(
  container: HTMLElement,
  options?: Partial<maplibregl.MapOptions>
): maplibregl.Map {
  return new maplibregl.Map({
    container,
    style: DEFAULT_STYLE,
    center: [MAP_CENTER.lng, MAP_CENTER.lat],
    zoom: MAP_ZOOM,
    attributionControl: false,
    ...options,
  })
}

export function createMarker(options?: maplibregl.MarkerOptions): maplibregl.Marker {
  return new maplibregl.Marker(options)
}

export function createPopup(options?: maplibregl.PopupOptions): maplibregl.Popup {
  return new maplibregl.Popup(options)
}

export function createNavigationControl(): maplibregl.NavigationControl {
  return new maplibregl.NavigationControl()
}

export function createGeolocateControl(
  options?: maplibregl.GeolocateControlOptions
): maplibregl.GeolocateControl {
  return new maplibregl.GeolocateControl({
    positionOptions: { enableHighAccuracy: true },
    trackUserLocation: true,
    ...options,
  })
}

export function formatCoordinate(lat: number, lng: number, decimals = 6): string {
  return `Lat: ${lat.toFixed(decimals)}, Lng: ${lng.toFixed(decimals)}`
}

export function isValidLatitude(lat: number): boolean {
  return typeof lat === 'number' && !isNaN(lat) && lat >= -90 && lat <= 90
}

export function isValidLongitude(lng: number): boolean {
  return typeof lng === 'number' && !isNaN(lng) && lng >= -180 && lng <= 180
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return isValidLatitude(lat) && isValidLongitude(lng)
}

export type { }
