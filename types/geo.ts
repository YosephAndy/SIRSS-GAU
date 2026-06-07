export type GeoPoint = {
  lat: number;
  lng: number;
};

export type MapBounds = {
  north: number;
  south: number;
  east: number;
  west: number;
};

export type MapViewport = {
  center: GeoPoint;
  zoom: number;
  bounds?: MapBounds;
};
