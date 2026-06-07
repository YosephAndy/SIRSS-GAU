-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create spatial indexes for better performance
CREATE INDEX IF NOT EXISTS idx_routes_geometry ON "Route" USING gist (
  ST_SetSRID(ST_GeomFromGeoJSON(jsonb_build_object(
    'type', 'LineString',
    'coordinates', (
      SELECT jsonb_agg(jsonb_build_array(lng, lat) ORDER BY order)
      FROM UNNEST(waypoints) WITH ORDINALITY AS w(lng, lat, order)
    )
  )), 4326)
);

-- Table to store GPS readings with PostGIS geometry
CREATE TABLE IF NOT EXISTS "GPSReadingSpatial" (
  "id" SERIAL PRIMARY KEY,
  "driverId" TEXT NOT NULL,
  "location" GEOGRAPHY(Point, 4326) NOT NULL,
  "speed" FLOAT,
  "heading" FLOAT,
  "timestamp" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gps_spatial_location ON "GPSReadingSpatial" USING gist (location);
CREATE INDEX IF NOT EXISTS idx_gps_driver_time ON "GPSReadingSpatial" ("driverId", "timestamp" DESC);

-- Function to get routes within a bounding box
CREATE OR REPLACE FUNCTION get_routes_in_bounds(
  min_lng FLOAT,
  min_lat FLOAT,
  max_lng FLOAT,
  max_lat FLOAT
)
RETURNS TABLE(id INT, name TEXT, zone_name TEXT, geom JSONB) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id,
    r.name,
    z.name as zone_name,
    ST_AsGeoJSON(ST_MakeLine(
      ARRAY(
        SELECT ST_SetSRID(ST_MakePoint(w.lng, w.lat), 4326)
        FROM UNNEST(r.waypoints) WITH ORDINALITY AS w(lng, lat, order)
        ORDER BY w.order
      )
    ))::JSONB as geom
  FROM "Route" r
  JOIN "Zone" z ON r."zoneId" = z.id
  WHERE r.isActive = true
  AND EXISTS (
    SELECT 1 FROM UNNEST(r.waypoints) w
    WHERE w.lng BETWEEN min_lng AND max_lng
    AND w.lat BETWEEN min_lat AND max_lat
  );
END;
$$ LANGUAGE plpgsql;

-- Function to find nearest route to a GPS point
CREATE OR REPLACE FUNCTION find_nearest_route(
  point_lng FLOAT,
  point_lat FLOAT,
  max_distance_meters FLOAT DEFAULT 1000
)
RETURNS TABLE(route_id INT, route_name TEXT, distance_meters FLOAT) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id as route_id,
    r.name as route_name,
    ST_Distance(
      ST_SetSRID(ST_MakePoint(point_lng, point_lat), 4326)::geography,
      ST_MakeLine(
        ARRAY(
          SELECT ST_SetSRID(ST_MakePoint(w.lng, w.lat), 4326)::geography
          FROM UNNEST(r.waypoints) WITH ORDINALITY AS w(lng, lat, order)
          ORDER BY w.order
        )
      )
    ) as distance_meters
  FROM "Route" r
  WHERE r.isActive = true
  ORDER BY distance_meters ASC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Function to get zone statistics
CREATE OR REPLACE FUNCTION get_zone_statistics()
RETURNS TABLE(
  zone_id INT,
  zone_name TEXT,
  total_routes INT,
  total_waypoints INT,
  total_schedules INT,
  bounds JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    z.id as zone_id,
    z.name as zone_name,
    COUNT(DISTINCT r.id)::INT as total_routes,
    COUNT(DISTINCT w.id)::INT as total_waypoints,
    COUNT(DISTINCT s.id)::INT as total_schedules,
    ST_AsGeoJSON(ST_Envelope(ST_Collect(
      ARRAY(
        SELECT ST_SetSRID(ST_MakePoint(w.lng, w.lat), 4326)
        FROM "Route" r
        JOIN "Waypoint" w ON r.id = w."routeId"
        WHERE r."zoneId" = z.id
      )
    )))::JSONB as bounds
  FROM "Zone" z
  LEFT JOIN "Route" r ON z.id = r."zoneId" AND r.isActive = true
  LEFT JOIN "Waypoint" w ON r.id = w."routeId"
  LEFT JOIN "Schedule" s ON z.id = s."zoneId"
  GROUP BY z.id, z.name;
END;
$$ LANGUAGE plpgsql;