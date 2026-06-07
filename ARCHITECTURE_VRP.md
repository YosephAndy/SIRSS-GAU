# Garbage Collection Route System - VRP Architecture Document

**Project:** SIRSS-GAU (Sistema Integral de Recolección de Sólidos - Gestión y Administración Urbana)
**Integration:** MapLibre GL JS + OpenStreetMap + OSRM (Open Source Routing Machine) + Vehicle Routing Problem (VRP) Optimization Engine
**Last Updated:** 2026-05-29

---

## Table of Contents

1. [Data Modeling](#1-data-modeling)
2. [Optimization Engine](#2-optimization-engine)
3. [System Workflow Pipeline](#3-system-workflow-pipeline)
4. [Integration & Output](#4-integration--output)
5. [Error Handling & Alerts](#5-error-handling--alerts)
6. [Implementation Guide](#6-implementation-guide)

---

## 1. Data Modeling

### 1.1 Core TypeScript Interfaces

```typescript
// src/features/routing/types/vrp.types.ts

import { Day, RouteStatus } from '@/app/generated/prisma/client'

// === CAPACITY & VEHICLE ===

interface VehicleCapacity {
  maxLoadKg: number        // kilograms
  maxVolumeM3: number      // cubic meters
  maxPoints: number        // max collection points per route
}

interface Vehicle {
  id: string
  licensePlate: string
  driverId: string
  capacity: VehicleCapacity
  currentLoadKg: number
  currentLoadM3: number
}

// === COLLECTION POINTS ===

interface CollectionPointPriority {
  level: 'critical' | 'high' | 'normal' | 'low'
  score: number            // 1-100, used in tie-breaking
  reason?: string
}

interface CollectionPointServiceDuration {
  avgSeconds: number       // typical service time at this point
  varianceSeconds: number   // deviation
  isDoubleVisit: boolean   // requires return later same day
}

interface GarbageCollectionPoint {
  // Identity
  id: string
  waypointId: number       // FK to existing Waypoint model
  routeId: number          // FK to Route

  // Location
  lat: number
  lng: number
  address: string

  // Capacity constraints
  estimatedVolumeM3: number
  estimatedWeightKg: number
  priority: CollectionPointPriority

  // Timing
  serviceDuration: CollectionPointServiceDuration
  timeWindow: TimeWindow

  // Metadata
  zoneId: number
  isActive: boolean
  visitedAt?: Date
  status: 'pending' | 'completed' | 'skipped' | 'failed'
}

// === TIME WINDOWS ===

interface TimeWindowConstraint {
  startMinutes: number     // minutes from midnight, e.g., 06:30 = 390
  endMinutes: number       // minutes from midnight, e.g., 07:10 = 430
  isHard: boolean          // hard = must respect; soft = penalized but allowed
  penaltyWeight?: number   // for soft windows, how much to penalize violation
}

type TimeWindow = TimeWindowConstraint

// === FREQUENCY CONSTRAINTS ===

type FrequencyType = 'daily' | 'weekly' | 'inter_day' | 'monthly'

interface FrequencyConstraint {
  type: FrequencyType
  daysOfWeek?: Day[]       // for weekly/inter-day
  intervalDays?: number    // for inter-day (e.g., every 2 days)
  maxSkipsAllowed: number  // how many consecutive days can be skipped
  lastServiced?: Date
  nextDue?: Date
}

interface CollectionSchedule {
  zoneId: number
  day: Day
  shift: 'MANANA' | 'TARDE' | 'FURGON'
  startTime: string       // "06:30"
  endTime: string          // "07:10"
  referenceStreet?: string
  referencePoint?: string
  serviceLabel?: string
  mapLat?: number
  mapLng?: number
  frequency: FrequencyConstraint
}

// === ROUTE ===

interface RouteSegment {
  fromPointId: string
  toPointId: string
  distanceMeters: number
  durationSeconds: number
  trafficLevel: 'low' | 'medium' | 'high'
  polyline: string         // encoded polyline for Mapbox
}

interface OptimizedWaypoint {
  sequence: number         // 1-based order in route
  pointId: string
  lat: number
  lng: number
  address: string
  estimatedArrivalMinutes: number
  estimatedDepartureMinutes: number
  timeWindow: TimeWindow
  instructions: string    // turn-by-turn to this point
  segmentFromPrevious?: RouteSegment
}

interface GarbageRoute {
  // Identity
  id: string
  routeId: number          // FK to existing Route model
  name: string
  zoneId: number

  // Assignment
  assignedDriverId?: string
  assignedDate: Date

  // Vehicle
  vehicle?: Vehicle

  // Optimized sequence
  waypoints: OptimizedWaypoint[]

  // Constraints that were applied
  params: RouteOptimizationParams

  // Statistics
  totalDistanceMeters: number
  totalDurationSeconds: number
  totalVolumeM3: number
  totalWeightKg: number
  estimatedStartTime: Date
  estimatedEndTime: Date

  // Status
  status: RouteStatus | 'optimized' | 'in_progress' | 'completed' | 'cancelled'
  actualWaypoints?: ActualWaypoint[]
}

interface ActualWaypoint extends OptimizedWaypoint {
  actualArrival?: Date
  actualDeparture?: Date
  scannedPhoto?: string    // photo evidence URL
  signature?: string       // signature data URL
  notes?: string
  skipReason?: string
}

// === OPTIMIZATION PARAMETERS ===

interface OptimizationConstraints {
  maxDistanceMeters: number
  maxDurationSeconds: number
  maxStopsPerRoute: number
  maxVolumeM3: number
  maxWeightKg: number
  maxTravelTimeBetweenStopsSeconds: number
  peakHourAvoidance: boolean
  peakHours?: { start: number; end: number }[]
  serviceTimeBufferSeconds: number
}

interface TrafficProfile {
  peakHours: { start: number; end: number; multiplier: number }[]
  offPeakMultiplier: number
  dateOverride?: string    // ISO date for special traffic patterns
}

interface RouteOptimizationParams {
  // Constraints
  constraints: OptimizationConstraints

  // Algorithm settings
  algorithm: 'nearest_neighbor' | '2opt_hybrid' | 'genetic' | 'or_tools'
  maxIterations: number
  improvementThreshold: number

  // Mapbox integration
  mapboxProfile: 'driving' | 'driving-traffic' | 'walking'
  trafficProfile: TrafficProfile

  // Priority settings
  prioritizeBy: 'time_window' | 'volume' | 'weight' | 'priority_score' | 'distance'
  allowSkipLowPriority: boolean
  skipThreshold: number    // priority score below which skipping is allowed

  // Time window settings
  timeWindowPenalty: number
  hardWindowBufferMinutes: number
}

// === API RESPONSE TYPES ===

interface OptimizationResult {
  success: boolean
  route?: GarbageRoute
  error?: string
  warnings: string[]
  metadata: {
    computationTimeMs: number
    iterationsRun: number
    distanceImprovementPercent: number
    mapboxApiCalls: number
  }
}

interface DistanceMatrix {
  points: GarbageCollectionPoint[]
  matrix: number[][]      // [i][j] = distance in meters from i to j
  durations: number[][]   // [i][j] = duration in seconds from i to j
  fetchedAt: Date
}

// === ZONE EXTENSIONS ===

interface ZoneWithGeometry {
  id: number
  name: string
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon
  centerLat: number
  centerLng: number
  bounds: { north: number; south: number; east: number; west: number }
}
```

### 1.2 Prisma Schema Extensions

```prisma
// Add to prisma/schema.prisma

// === VRP-RELATED EXTENSIONS ===

model CollectionPoint {
  id              String   @id @default(cuid())
  waypointId     Int      @unique
  waypoint        Waypoint @relation(fields: [waypointId], references: [id])

  estimatedVolumeM3 Float @default(0.5)
  estimatedWeightKg Float @default(10.0)
  priorityScore    Int    @default(50) // 1-100

  serviceAvgSeconds Int   @default(120)
  isDoubleVisit     Boolean @default(false)

  // Time window (minutes from midnight)
  twStartMinutes   Int?
  twEndMinutes     Int?
  isTwHard        Boolean @default(true)

  // Frequency
  frequencyType   FrequencyType @default(DAILY)
  lastServiced    DateTime?
  nextDue         DateTime?

  isActive        Boolean  @default(true)
  visitedAt       DateTime?

  @@index([waypointId])
  @@index([routeId])
}

enum FrequencyType {
  DAILY
  WEEKLY
  INTER_DAY
  MONTHLY
}

model RouteOptimization {
  id              String   @id @default(cuid())
  routeId        Int
  route          Route    @relation(fields: [routeId], references: [id])

  // Optimization results
  optimizedWaypoints Json  // Array of { sequence, waypointId, lat, lng, estimatedArrival, instructions }
  totalDistanceM   Float
  totalDurationS    Int
  totalVolumeM3     Float
  totalWeightKg     Float

  // Constraints used
  constraints     Json

  // Mapbox data
  distanceMatrixUrl String?
  directionsCache   Json?

  // Computation metadata
  computationTimeMs Int
  iterationsRun     Int
  mapboxApiCalls    Int

  createdAt       DateTime @default(now())
  appliedAt       DateTime?

  @@index([routeId])
  @@index([createdAt])
}

model RouteExecution {
  id              String   @id @default(cuid())
  routeId        Int
  assignedRouteId Int      @unique
  assignedRoute   AssignedRoute @relation(fields: [assignedRouteId], references: [id])

  // Actual execution data
  startedAt       DateTime?
  completedAt    DateTime?

  // Actual waypoints execution
  executedWaypoints Json  // Array of { waypointId, actualArrival, actualDeparture, status, notes }

  // Deviation from plan
  totalDistanceM  Float?
  totalDurationS  Int?
  skippedCount    Int      @default(0)
  failedCount     Int      @default(0)

  // GPS trail
  gpsTrail        Json?    // Array of { lat, lng, timestamp }

  @@index([assignedRouteId])
  @@index([routeId])
}
```

### 1.3 Zod Schemas for VRP

```typescript
// src/features/routing/schemas/vrp.schema.ts

import * as z from 'zod'

export const collectionPointSchema = z.object({
  waypointId: z.number().int().positive(),
  routeId: z.number().int().positive(),
  estimatedVolumeM3: z.number().min(0).max(10).default(0.5),
  estimatedWeightKg: z.number().min(0).max(500).default(10),
  priorityScore: z.number().int().min(1).max(100).default(50),
  serviceAvgSeconds: z.number().int().min(30).max(600).default(120),
  isDoubleVisit: z.boolean().default(false),
  twStartMinutes: z.number().int().min(0).max(1440).optional(),
  twEndMinutes: z.number().int().min(0).max(1440).optional(),
  isTwHard: z.boolean().default(true),
  frequencyType: z.enum(['DAILY', 'WEEKLY', 'INTER_DAY', 'MONTHLY']).default('DAILY'),
})

export const optimizationParamsSchema = z.object({
  constraints: z.object({
    maxDistanceMeters: z.number().min(500).max(50000).default(15000),
    maxDurationSeconds: z.number().min(1800).max(28800).default(14400),
    maxStopsPerRoute: z.number().int().min(5).max(100).default(30),
    maxVolumeM3: z.number().min(1).max(20).default(8),
    maxWeightKg: z.number().min(100).max(10000).default(3000),
    maxTravelTimeBetweenStopsSeconds: z.number().min(60).max(1800).default(600),
    peakHourAvoidance: z.boolean().default(true),
    peakHours: z.array(z.object({
      start: z.number().int().min(0).max(1439),
      end: z.number().int().min(0).max(1439),
    })).optional(),
    serviceTimeBufferSeconds: z.number().int().min(0).max(300).default(30),
  }),
  algorithm: z.enum(['nearest_neighbor', '2opt_hybrid', 'genetic', 'or_tools']).default('2opt_hybrid'),
  maxIterations: z.number().int().min(100).max(10000).default(1000),
  improvementThreshold: z.number().min(0.001).max(0.1).default(0.01),
  mapboxProfile: z.enum(['driving', 'driving-traffic', 'walking']).default('driving-traffic'),
  prioritizeBy: z.enum(['time_window', 'volume', 'weight', 'priority_score', 'distance']).default('time_window'),
  allowSkipLowPriority: z.boolean().default(false),
  skipThreshold: z.number().int().min(1).max(100).default(20),
  timeWindowPenalty: z.number().min(0).max(1000).default(100),
  hardWindowBufferMinutes: z.number().int().min(0).max(30).default(5),
})

export type CollectionPointInput = z.infer<typeof collectionPointSchema>
export type OptimizationParamsInput = z.infer<typeof optimizationParamsSchema>
```

---

## 2. Optimization Engine

### 2.1 Algorithmic Approach: VRPTW

The system solves a **Vehicle Routing Problem with Time Windows (VRPTW)** using a hybrid heuristic approach.

```
VRPTW Definition:
- Set of collection points C = {c1, c2, ..., cn}
- Each point ci has:
  - Location (lat, lng)
  - Time window [ei, li] (earliest, latest service time)
  - Service duration si
  - Volume vi, Weight wi
- Fleet of homogeneous vehicles V with capacity (Qv, Qm)
- Depot at known location
- Objective: minimize total distance while respecting:
  - Capacity constraints
  - Time window constraints
  - Maximum route duration
```

### 2.2 Hybrid Algorithm: Nearest Neighbor + 2-opt

```
┌─────────────────────────────────────────────────────────────────┐
│                    OPTIMIZATION PIPELINE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Phase 1: NEAREST NEIGHCON HEURISTIC (Constructive)            │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  1. Start from depot (first waypoint with order=1)            │
│  2. At each step, select nearest unvisited point that:        │
│     a) Does not violate capacity                               │
│     b) Does not violate time window (or soft-penalized)       │
│     c) Does not cause route to exceed max duration            │
│  3. Repeat until no valid points remain                       │
│  4. Return to depot                                           │
│                                                                 │
│  Complexity: O(n²)                                            │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Phase 2: 2-OPT IMPROVEMENT (Local Search)                    │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  1. For each pair of edges (i,j) and (k,l) in route:         │
│  2. If swapping reduces total distance AND respects constraints │
│  3. Apply swap: reconnect i→l and k→j                         │
│  4. Repeat until no improvement found OR iterations exhausted  │
│  5. Apply all accepted swaps                                   │
│                                                                 │
│  Complexity: O(n² × iterations)                               │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Phase 3: TIME WINDOW ADJUSTMENT                               │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  1. For each point, calculate actual arrival time              │
│  2. If hard window violated:                                  │
│     - Mark route as infeasible or                              │
│     - Rearrange sequence to meet window                        │
│  3. If soft window violated:                                   │
│     - Calculate penalty                                        │
│     - Include in objective function                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 OSRM (Open Source Routing Machine) API Integration

```typescript
// src/features/routing/services/mapbox.service.ts

import { prisma } from '@/lib/prisma'

const MAPBOX_API_BASE = 'https://api.mapbox.com/directions/v5/mapbox'

interface MapboxDirectionsResponse {
  routes: Array<{
    distance: number      // meters
    duration: number      // seconds
    geometry: string      // encoded polyline
    traffic?: number      // average speed
  }>
}

interface MapboxDistanceMatrixResponse {
  distances: number[][]   // meters
  durations: number[][]   // seconds
}

export async function getDistanceMatrix(
  points: GarbageCollectionPoint[],
  profile: 'driving' | 'driving-traffic' | 'walking' = 'driving-traffic'
): Promise<DistanceMatrix> {
  // Build coordinates string: lon,lat;lon,lat;...
  const coordinates = points
    .map(p => `${p.lng},${p.lat}`)
    .join(';')

  const url = `${MAPBOX_API_BASE}/${profile}/${coordinates}?access_token=${process.env.MAPBOX_TOKEN}&matrix=1`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Mapbox API error: ${response.status}`)
  }

  const data: MapboxDistanceMatrixResponse = await response.json()

  return {
    points,
    matrix: data.distances,
    durations: data.durations,
    fetchedAt: new Date(),
  }
}

export async function getRouteDirections(
  waypoints: OptimizedWaypoint[],
  profile: 'driving' | 'driving-traffic' = 'driving-traffic'
): Promise<RouteSegment[]> {
  const coordinates = waypoints
    .map(wp => `${wp.lng},${wp.lat}`)
    .join(';')

  const url = `${MAPBOX_API_BASE}/${profile}/${coordinates}?access_token=${process.env.MAPBOX_TOKEN}&steps=true&banner=true`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Mapbox API error: ${response.status}`)
  }

  const data = await response.json()

  return data.routes[0].legs.map((leg: any, idx: number) => ({
    fromPointId: waypoints[idx].pointId,
    toPointId: waypoints[idx + 1]?.pointId ?? 'depot',
    distanceMeters: leg.distance,
    durationSeconds: leg.duration,
    trafficLevel: classifyTraffic(leg.duration, leg.distance),
    polyline: leg.steps.map((s: any) => s.maneuver.instruction).join(' | '),
  }))
}

function classifyTraffic(duration: number, distance: number): 'low' | 'medium' | 'high' {
  const avgSpeedKmh = (distance / 1000) / (duration / 3600)
  if (avgSpeedKmh > 30) return 'low'
  if (avgSpeedKmh > 15) return 'medium'
  return 'high'
}
```

### 2.4 Core Optimization Pseudocode

```python
# Pseudocode: Hybrid VRPTW Optimization

function optimizeRoute(points, params, distanceMatrix):
    # Phase 1: Construct initial route using Nearest Neighbor
    route = nearestNeighborConstruction(points, params, distanceMatrix)

    # Phase 2: Improve route using 2-opt
    improvedRoute = twoOptImprovement(route, params, distanceMatrix)

    # Phase 3: Time window validation and adjustment
    finalRoute = adjustForTimeWindows(improvedRoute, params)

    return finalRoute


function nearestNeighborConstruction(points, params, matrix):
    route = []
    remaining = points.copy()
    currentPoint = findDepot(points)  # waypoint with lowest order
    currentTime = params.shiftStartMinutes * 60  # convert to seconds

    capacityVolume = params.constraints.maxVolumeM3
    capacityWeight = params.constraints.maxWeightKg

    while remaining not empty:
        # Find nearest valid point
        bestPoint = None
        bestScore = Infinity

        for candidate in remaining:
            dist = matrix[currentPoint][candidate]
            travelTime = dist / averageSpeed  # rough estimate

            # Check capacity
            if candidate.volume > capacityVolume: continue
            if candidate.weight > capacityWeight: continue

            # Check time window feasibility
            arrivalTime = currentTime + travelTime
            if params.peakHourAvoidance:
                arrivalTime = adjustForPeakHours(arrivalTime, params.peakHours)

            twPenalty = 0
            if candidate.timeWindow.isHard:
                if arrivalTime < candidate.timeWindow.start:
                    arrivalTime = candidate.timeWindow.start
                if arrivalTime > candidate.timeWindow.end:
                    continue  # Hard constraint violated
            else:
                if arrivalTime < candidate.timeWindow.start:
                    arrivalTime = candidate.timeWindow.start
                if arrivalTime > candidate.timeWindow.end:
                    twPenalty = params.timeWindowPenalty * (arrivalTime - candidate.timeWindow.end) / 60

            # Calculate score (distance + time window penalty)
            score = dist + (twPenalty * 1000)

            if score < bestScore:
                bestScore = score
                bestPoint = candidate

        if bestPoint is None:
            break  # No valid point found

        route.append(bestPoint)
        remaining.remove(bestPoint)
        currentTime = arrivalTime + bestPoint.serviceDuration
        capacityVolume -= bestPoint.volume
        capacityWeight -= bestPoint.weight
        currentPoint = bestPoint

    return route


function twoOptImprovement(route, params, matrix):
    improved = True
    iterations = 0
    bestDistance = calculateTotalDistance(route, matrix)

    while improved and iterations < params.maxIterations:
        improved = False
        iterations += 1

        for i in range(1, len(route) - 2):
            for k in range(i + 1, len(route)):
                # Try swapping edges (i, i+1) and (k, k+1)
                oldDistance = matrix[route[i]][route[i+1]] + matrix[route[k]][route[k+1]]

                # New route: ... route[i] -> route[k] -> route[i+1] -> route[k+1] ...
                newDistance = matrix[route[i]][route[k]] + matrix[route[i+1]][route[k+1]]

                if newDistance < oldDistance:
                    # Check if new order respects constraints
                    newRoute = swapEdges(route, i, k)
                    if validateRouteConstraints(newRoute, params):
                        route = newRoute
                        improved = True

        currentDistance = calculateTotalDistance(route, matrix)
        if (bestDistance - currentDistance) / bestDistance < params.improvementThreshold:
            break

        bestDistance = currentDistance

    return route


function adjustForPeakHours(arrivalTimeSeconds, peakHours):
    currentHour = (arrivalTimeSeconds / 3600) % 24

    for peak in peakHours:
        if peak.start <= currentHour < peak.end:
            # Add 1.5x multiplier to travel time through peak zone
            return arrivalTimeSeconds * 1.5

    return arrivalTimeSeconds
```

### 2.5 Capacity-Constrained Routing

```typescript
// src/features/routing/services/optimization.service.ts

interface CapacityState {
  currentVolumeM3: number
  currentWeightKg: number
  remainingVolumeM3: number
  remainingWeightKg: number
  pointsServiced: number
}

function validateCapacity(
  point: GarbageCollectionPoint,
  state: CapacityState,
  params: OptimizationConstraints
): { valid: boolean; reason?: string } {
  if (point.estimatedVolumeM3 > state.remainingVolumeM3) {
    return { valid: false, reason: `Volume overflow: need ${point.estimatedVolumeM3}m3, have ${state.remainingVolumeM3}m3` }
  }
  if (point.estimatedWeightKg > state.remainingWeightKg) {
    return { valid: false, reason: `Weight overflow: need ${point.estimatedWeightKg}kg, have ${state.remainingWeightKg}kg` }
  }
  if (state.pointsServiced >= params.maxStopsPerRoute) {
    return { valid: false, reason: `Max stops reached: ${params.maxStopsPerRoute}` }
  }
  return { valid: true }
}

function checkRouteFeasibility(
  route: GarbageCollectionPoint[],
  distanceMatrix: number[][],
  params: OptimizationParams
): { feasible: boolean; violations: string[] } {
  const violations: string[] = []
  let currentTime = params.constraints.shiftStartMinutes * 60
  const capacityState: CapacityState = {
    currentVolumeM3: 0,
    currentWeightKg: 0,
    remainingVolumeM3: params.constraints.maxVolumeM3,
    remainingWeightKg: params.constraints.maxWeightKg,
    pointsServiced: 0,
  }

  for (let i = 0; i < route.length; i++) {
    const point = route[i]

    // Check capacity
    const capCheck = validateCapacity(point, capacityState, params.constraints)
    if (!capCheck.valid) {
      violations.push(`Point ${point.id} at index ${i}: ${capCheck.reason}`)
    } else {
      capacityState.currentVolumeM3 += point.estimatedVolumeM3
      capacityState.currentWeightKg += point.estimatedWeightKg
      capacityState.remainingVolumeM3 -= point.estimatedVolumeM3
      capacityState.remainingWeightKg -= point.estimatedWeightKg
      capacityState.pointsServiced++
    }

    // Check travel time
    if (i > 0) {
      const travelTime = distanceMatrix[i-1][i]
      if (travelTime > params.constraints.maxTravelTimeBetweenStopsSeconds) {
        violations.push(`Point ${point.id}: travel time ${travelTime}s exceeds max ${params.constraints.maxTravelTimeBetweenStopsSeconds}s`)
      }
    }

    // Check time window
    const arrivalTime = currentTime + (distanceMatrix[i-1]?.[i] ?? 0)
    if (point.timeWindow.isHard) {
      if (arrivalTime > point.timeWindow.endMinutes * 60) {
        violations.push(`Point ${point.id}: hard window violated (arrival ${arrivalTime / 60}min > end ${point.timeWindow.endMinutes}min)`)
      }
    }

    currentTime = arrivalTime + point.serviceDuration.avgSeconds

    // Check max duration
    if (currentTime > params.constraints.maxDurationSeconds) {
      violations.push(`Route exceeds max duration: ${currentTime}s > ${params.constraints.maxDurationSeconds}s`)
    }
  }

  return {
    feasible: violations.length === 0,
    violations,
  }
}
```

---

## 3. System Workflow Pipeline

### 3.1 Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           VRP SYSTEM DATA FLOW                                │
└──────────────────────────────────────────────────────────────────────────────┘

  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
  │   Zones     │     │   Routes    │     │  Waypoints  │     │  Schedules  │
  │  (6 zones)  │     │  (16 routes)│     │ (per route) │     │ (zone/day)  │
  └──────┬──────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
         │                   │                   │                   │
         └───────────────────┴───────────────────┴───────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │     PRISMA DATABASE          │
                    │  (PostgreSQL + Prisma)       │
                    └──────────────────────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
     ┌─────────────────────┐        ┌─────────────────────────┐
     │  CollectionPoints   │        │   RouteOptimization     │
     │  (enhanced waypoints│        │   (optimized sequences) │
     │   with VRP data)    │        └─────────────────────────┘
     └─────────────────────┘                    │
                                               ▼
                    ┌───────────────────────────────────────────┐
                    │         OPTIMIZATION ENGINE                │
                    │                                            │
                    │  ┌─────────────┐   ┌─────────────┐        │
                    │  │ Distance    │   │ Algorithm   │        │
                    │  │ Matrix      │──▶│ (NN + 2opt) │        │
                    │  │ (Mapbox)    │   │             │        │
                    │  └─────────────┘   └──────┬──────┘        │
                    │                           │                │
                    │  ┌─────────────┐   ┌──────▼──────┐        │
                    │  │ Capacity    │◀──│ Optimized   │        │
                    │  │ Validator   │   │ Route       │        │
                    │  └─────────────┘   └─────────────┘        │
                    └───────────────────────────────────────────┘
                                               │
                    ┌──────────────────────────┴──────────────────┐
                    ▼                                               ▼
    ┌───────────────────────────┐               ┌───────────────────────────┐
    │   ADMIN DASHBOARD         │               │   DRIVER MOBILE           │
    │   - Route visualization   │               │   - Navigation             │
    │   - Schedule management   │               │   - Waypoint status        │
    │   - Assignment control    │               │   - Voice prompts          │
    └───────────────────────────┘               └───────────────────────────┘
```

### 3.2 Step-by-Step Computational Flow

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                        ROUTE OPTIMIZATION WORKFLOW                              │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  STEP 1: Data Aggregation                                                       │
│  ─────────────────────────────────────────────────────────────────────────────  │
│  Input: zoneId, day, shift, date                                                │
│                                                                                │
│  1.1 Fetch Zone geometry                                                        │
│      → ZoneWithGeometry { id, name, bounds, centerLat/Lng }                   │
│                                                                                │
│  1.2 Fetch Routes for zone (isActive = true)                                   │
│      → Route[] { id, name, waypoints[] }                                       │
│                                                                                │
│  1.3 Fetch CollectionPoints for each route                                     │
│      → CollectionPoint[] with volume, weight, timeWindow                       │
│                                                                                │
│  1.4 Fetch Schedule for time window constraints                                │
│      → CollectionSchedule { shift, startTime, endTime }                       │
│                                                                                │
│  Output: { zone, routes, collectionPoints, schedule }                         │
│                                                                                │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  STEP 2: Distance Matrix Generation                                             │
│  ─────────────────────────────────────────────────────────────────────────────  │
│  Input: collectionPoints[]                                                      │
│                                                                                │
│  2.1 Build coordinate string: "lng,lat;lng,lat;..."                            │
│                                                                                │
│  2.2 Call Mapbox Matrix API:                                                   │
│      POST https://api.mapbox.com/directions/v5/mapbox/driving-traffic/         │
│        ?coordinates={coords}&access_token={token}&matrix=1                    │
│                                                                                │
│  2.3 Parse response into:                                                       │
│      distances[n][n]  // meters                                               │
│      durations[n][n]  // seconds                                               │
│                                                                                │
│  2.4 Cache result in RouteOptimization record                                  │
│                                                                                │
│  Output: DistanceMatrix { points, matrix, durations, fetchedAt }              │
│                                                                                │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  STEP 3: Route Optimization Algorithm                                          │
│  ─────────────────────────────────────────────────────────────────────────────  │
│  Input: collectionPoints, distanceMatrix, params                                │
│                                                                                │
│  3.1 Phase 1 - Nearest Neighbor Construction                                   │
│      for each unvisited point:                                                 │
│        calculate score = distance + TWpenalty                                 │
│        select lowest score that respects capacity                             │
│        update currentTime, remainingCapacity                                   │
│                                                                                │
│  3.2 Phase 2 - 2-opt Improvement                                               │
│      repeat until no improvement OR maxIterations:                             │
│        for each edge pair:                                                     │
│          if swap improves total AND respects constraints:                      │
│            apply swap                                                          │
│                                                                                │
│  3.3 Phase 3 - Time Window Adjustment                                          │
│      for each point in route:                                                  │
│        calculate actual arrival                                                │
│        if hard window violated → mark infeasible                               │
│        if soft window violated → calculate penalty                             │
│                                                                                │
│  Output: OptimizedWaypoint[] with sequence, estimatedArrival, instructions     │
│                                                                                │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  STEP 4: Turn-by-turn Instruction Generation                                   │
│  ─────────────────────────────────────────────────────────────────────────────  │
│  Input: optimizedWaypoints[]                                                   │
│                                                                                │
│  4.1 Call Mapbox Directions API with steps=true:                                │
│      GET /mapbox/driving/{coordinates}?steps=true                              │
│                                                                                │
│  4.2 Parse legs and steps into instructions:                                   │
│      "Gire a la derecha en Av. de la Cultura"                                  │
│      "Continúe 200 metros"                                                      │
│      "Punto de recojo #5: Av. Haya de la Torre 342"                            │
│                                                                                │
│  4.3 Attach instructions to each OptimizedWaypoint                            │
│                                                                                │
│  Output: OptimizedWaypoint[] with instructions[]                               │
│                                                                                │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  STEP 5: Schedule Integration & Storage                                        │
│  ─────────────────────────────────────────────────────────────────────────────  │
│  Input: optimizedRoute, routeExecution                                          │
│                                                                                │
│  5.1 Save RouteOptimization record                                             │
│      → optimizedWaypoints JSON                                                 │
│      → constraints, computation metadata                                       │
│                                                                                │
│  5.2 Create/Update AssignedRoute (if auto-assign enabled)                      │
│                                                                                │
│  5.3 Publish to driver dashboard (SWR revalidate)                             │
│                                                                                │
│  Output: GarbageRoute ready for execution                                      │
│                                                                                │
└────────────────────────────────────────────────────────────────────────────────┘
```

### 3.3 Integration with Existing Schedule Schema

```typescript
// src/features/routing/services/routing.service.ts

import { prisma } from '@/lib/prisma'
import { getDistanceMatrix } from './mapbox.service'
import { optimizeRoute } from './optimization.service'
import type { OptimizationParams, GarbageRoute, CollectionPoint } from '../types/vrp.types'

export async function generateOptimizedRoute(
  zoneId: number,
  day: Day,
  shift: 'MANANA' | 'TARDE' | 'FURGON',
  params: RouteOptimizationParams
): Promise<OptimizationResult> {
  const startTime = Date.now()

  // Step 1: Fetch route data with collection points
  const route = await prisma.route.findFirst({
    where: { zoneId, isActive: true },
    include: {
      waypoints: { orderBy: { order: 'asc' } },
      zone: true,
    },
  })

  if (!route) {
    return { success: false, error: 'No active route found for zone', warnings: [], metadata: { computationTimeMs: 0, iterationsRun: 0, distanceImprovementPercent: 0, mapboxApiCalls: 0 } }
  }

  // Step 2: Get collection points with VRP data
  const collectionPoints = await prisma.collectionPoint.findMany({
    where: { routeId: route.id, isActive: true },
  })

  // Step 3: Get schedule for time windows
  const schedule = await prisma.schedule.findFirst({
    where: { zoneId, day, shift },
  })

  // Convert to VRP types
  const points: CollectionPoint[] = collectionPoints.map(cp => ({
    id: cp.id,
    waypointId: cp.waypointId,
    routeId: route.id,
    lat: route.waypoints.find(w => w.id === cp.waypointId)!.lat,
    lng: route.waypoints.find(w => w.id === cp.waypointId)!.lng,
    address: route.waypoints.find(w => w.id === cp.waypointId)!.address ?? '',
    estimatedVolumeM3: cp.estimatedVolumeM3,
    estimatedWeightKg: cp.estimatedWeightKg,
    priority: { level: 'normal', score: cp.priorityScore },
    serviceDuration: { avgSeconds: cp.serviceAvgSeconds, varianceSeconds: 30, isDoubleVisit: cp.isDoubleVisit },
    timeWindow: {
      startMinutes: schedule ? timeToMinutes(schedule.startTime) : 0,
      endMinutes: schedule ? timeToMinutes(schedule.endTime) : 1440,
      isHard: true,
    },
    zoneId,
    isActive: true,
    status: 'pending',
  }))

  // Step 4: Generate distance matrix via Mapbox
  let matrix
  try {
    matrix = await getDistanceMatrix(points, params.mapboxProfile as any)
  } catch (error) {
    return { success: false, error: `Mapbox API failed: ${error}`, warnings: ['Using fallback distance calculation'], metadata: { computationTimeMs: Date.now() - startTime, iterationsRun: 0, distanceImprovementPercent: 0, mapboxApiCalls: 1 } }
  }

  // Step 5: Run optimization
  const optimizedWaypoints = optimizeRoute(points, params, matrix)

  // Step 6: Calculate route statistics
  const totalDistance = optimizedWaypoints.reduce((sum, wp, idx) => {
    if (idx === 0) return 0
    return sum + (matrix.matrix[idx-1]?.[idx] ?? 0)
  }, 0)

  const totalDuration = optimizedWaypoints.reduce((sum, wp) => {
    return sum + wp.serviceDuration.avgSeconds
  }, 0) + (totalDistance / 20) // rough speed estimate

  // Step 7: Store optimization result
  await prisma.routeOptimization.create({
    data: {
      routeId: route.id,
      optimizedWaypoints: optimizedWaypoints as any,
      totalDistanceM: totalDistance,
      totalDurationS: totalDuration,
      totalVolumeM3: points.reduce((sum, p) => sum + p.estimatedVolumeM3, 0),
      totalWeightKg: points.reduce((sum, p) => sum + p.estimatedWeightKg, 0),
      constraints: params as any,
      computationTimeMs: Date.now() - startTime,
      iterationsRun: params.maxIterations,
      mapboxApiCalls: 1,
    },
  })

  return {
    success: true,
    route: {
      id: route.id,
      routeId: route.id,
      name: route.name,
      zoneId,
      assignedDate: new Date(),
      waypoints: optimizedWaypoints,
      params,
      totalDistanceMeters: totalDistance,
      totalDurationSeconds: totalDuration,
      totalVolumeM3: points.reduce((sum, p) => sum + p.estimatedVolumeM3, 0),
      totalWeightKg: points.reduce((sum, p) => sum + p.estimatedWeightKg, 0),
      estimatedStartTime: new Date(),
      estimatedEndTime: new Date(Date.now() + totalDuration * 1000),
      status: 'optimized',
    },
    warnings: [],
    metadata: {
      computationTimeMs: Date.now() - startTime,
      iterationsRun: params.maxIterations,
      distanceImprovementPercent: 0,
      mapboxApiCalls: 1,
    },
  }
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}
```

---

## 4. Integration & Output

### 4.1 MapLibre Visualization Components

```typescript
// src/features/routing/components/optimized-route-map.tsx

'use client'

import React, { useMemo } from 'react'
import Map, { Marker, Source, Layer, NavigationControl } from 'react-map-gl/mapbox'
import type { GarbageRoute, OptimizedWaypoint } from '../types/vrp.types'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ''

const STATUS_COLORS = {
  pending: '#3b82f6',    // blue
  completed: '#22c55e',  // green
  skipped: '#f59e0b',     // amber
  failed: '#ef4444',     // red
  in_progress: '#8b5cf6', // violet
}

const ZONE_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6',
]

interface OptimizedRouteMapProps {
  route: GarbageRoute
  showAllZones?: boolean
  activeWaypointId?: string
  onWaypointClick?: (waypoint: OptimizedWaypoint) => void
}

export function OptimizedRouteMap({
  route,
  showAllZones = false,
  activeWaypointId,
  onWaypointClick,
}: OptimizedRouteMapProps) {
  const routeGeoJSON = useMemo(() => ({
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: route.waypoints.map(wp => [wp.lng, wp.lat]),
    },
  }), [route])

  const waypointMarkers = useMemo(() => route.waypoints.map((wp, idx) => ({
    id: wp.pointId,
    position: [wp.lng, wp.lat] as [number, number],
    sequence: idx + 1,
    address: wp.address,
    estimatedArrival: wp.estimatedArrivalMinutes,
    status: route.actualWaypoints?.find(aw => aw.pointId === wp.pointId)?.status ?? 'pending',
    isActive: wp.pointId === activeWaypointId,
  })), [route, activeWaypointId])

  return (
    <Map
      initialViewState={{
        longitude: route.waypoints[0]?.lng ?? -71.97,
        latitude: route.waypoints[0]?.lat ?? -13.52,
        zoom: 14,
      }}
      style={{ width: '100%', height: '500px' }}
      mapStyle="mapbox://styles/mapbox/streets-v12"
      mapboxAccessToken={MAPBOX_TOKEN}
    >
      <NavigationControl position="bottom-right" />

      {/* Route trajectory line */}
      <Source id="route-line" type="geojson" data={routeGeoJSON}>
        <Layer
          id="route-line-layer"
          type="line"
          paint={{
            'line-color': '#0891b2',
            'line-width': 5,
            'line-opacity': 0.8,
          }}
        />
        <Layer
          id="route-line-casing"
          type="line"
          paint={{
            'line-color': '#ffffff',
            'line-width': 7,
            'line-opacity': 0.5,
          }}
        />
      </Source>

      {/* Direction arrows along route */}
      {route.waypoints.slice(0, -1).map((wp, idx) => {
        const nextWp = route.waypoints[idx + 1]
        const midLng = (wp.lng + nextWp.lng) / 2
        const midLat = (wp.lat + nextWp.lat) / 2
        const angle = Math.atan2(nextWp.lat - wp.lat, nextWp.lng - wp.lng) * 180 / Math.PI

        return (
          <Marker key={`arrow-${wp.pointId}`} longitude={midLng} latitude={midLat}>
            <div
              className="text-cyan-600 text-lg font-bold"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              →
            </div>
          </Marker>
        )
      })}

      {/* Waypoint markers */}
      {waypointMarkers.map(marker => (
        <Marker
          key={marker.id}
          longitude={marker.position[0]}
          latitude={marker.position[1]}
          anchor="center"
          onClick={() => onWaypointClick?.(route.waypoints.find(w => w.pointId === marker.id)!)}
        >
          <div
            className={`
              flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg
              transition-all cursor-pointer
              ${marker.isActive ? 'ring-4 ring-cyan-400 scale-125' : ''}
            `}
            style={{ backgroundColor: STATUS_COLORS[marker.status as keyof typeof STATUS_COLORS] }}
          >
            <span className="text-white text-sm font-bold">{marker.sequence}</span>
          </div>
        </Marker>
      ))}

      {/* Start marker (green) */}
      <Marker
        longitude={route.waypoints[0]?.lng}
        latitude={route.waypoints[0]?.lat}
        anchor="top"
      >
        <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded shadow">
          INICIO
        </div>
      </Marker>

      {/* End marker (red) */}
      <Marker
        longitude={route.waypoints[route.waypoints.length - 1]?.lng}
        latitude={route.waypoints[route.waypoints.length - 1]?.lat}
        anchor="top"
      >
        <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded shadow">
          FIN
        </div>
      </Marker>

      {/* Legend */}
      <div className="absolute top-4 left-4 bg-white rounded-lg p-3 shadow text-xs">
        <div className="font-semibold mb-2">Estado de Puntos</div>
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="capitalize">{status.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    </Map>
  )
}
```

### 4.2 Driver Execution Module with Voice Prompts

```typescript
// src/features/routing/components/driver-navigation.tsx

'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetcher } from '@/lib/utils/fetcher'
import type { GarbageRoute, OptimizedWaypoint } from '../types/vrp.types'
import { OptimizedRouteMap } from './optimized-route-map'

interface DriverNavigationProps {
  route: GarbageRoute
  onWaypointStatusChange?: (pointId: string, status: string, notes?: string) => void
}

export function DriverNavigation({ route, onWaypointStatusChange }: DriverNavigationProps) {
  const [currentWaypointIndex, setCurrentWaypointIndex] = useState(0)
  const [completedWaypoints, setCompletedWaypoints] = useState<Set<string>>(new Set())
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null)

  const currentWaypoint = route.waypoints[currentWaypointIndex]
  const nextWaypoint = route.waypoints[currentWaypointIndex + 1]

  // Voice prompt system
  useEffect(() => {
    if (!currentWaypoint) return

    const announcement = `
      Punto ${currentWaypointIndex + 1} de ${route.waypoints.length}.
     Dirección: ${currentWaypoint.address}.
      Tiempo estimado de llegada: ${Math.floor(currentWaypoint.estimatedArrivalMinutes / 60)} horas ${currentWaypoint.estimatedArrivalMinutes % 60} minutos.
    `

    speak(announcement)
  }, [currentWaypointIndex, currentWaypoint])

  function speak(text: string) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'es-PE'
      utterance.rate = 1.0
      utterance.pitch = 1.0
      speechRef.current = utterance
      window.speechSynthesis.speak(utterance)
    }
  }

  function announceNextWaypoint() {
    if (!nextWaypoint) {
      speak('Ha completado todos los puntos de la ruta.')
      return
    }

    speak(`
      Siguiente punto: ${currentWaypointIndex + 2}.
     Dirección: ${nextWaypoint.address}.
    `)
  }

  async function markWaypointComplete(waypointId: string) {
    setCompletedWaypoints(prev => new Set([...prev, waypointId]))
    onWaypointStatusChange?.(waypointId, 'completed')

    // Auto-advance to next waypoint
    if (currentWaypointIndex < route.waypoints.length - 1) {
      setCurrentWaypointIndex(prev => prev + 1)
      announceNextWaypoint()
    }
  }

  async function markWaypointSkipped(waypointId: string, reason: string) {
    onWaypointStatusChange?.(waypointId, 'skipped', reason)
    speak(`Punto saltado: ${reason}`)

    if (currentWaypointIndex < route.waypoints.length - 1) {
      setCurrentWaypointIndex(prev => prev + 1)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Map */}
      <div className="flex-1">
        <OptimizedRouteMap
          route={route}
          activeWaypointId={currentWaypoint?.pointId}
        />
      </div>

      {/* Navigation panel */}
      <div className="bg-white border-t border-slate-200 p-4">
        <div className="max-w-2xl mx-auto">
          {/* Current waypoint info */}
          {currentWaypoint && (
            <div className="bg-cyan-50 border border-cyan-200 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-cyan-700">
                  Punto {currentWaypointIndex + 1} de {route.waypoints.length}
                </span>
                <span className="text-xs text-cyan-600">
                  ETA: {Math.floor(currentWaypoint.estimatedArrivalMinutes / 60)}:
                  {String(currentWaypoint.estimatedArrivalMinutes % 60).padStart(2, '0')}
                </span>
              </div>
              <div className="text-lg font-bold text-slate-900 mb-1">
                {currentWaypoint.address}
              </div>
              {currentWaypoint.instructions && (
                <div className="text-sm text-slate-600">
                  {currentWaypoint.instructions}
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => markWaypointComplete(currentWaypoint.pointId)}
              className="bg-green-500 hover:bg-green-600 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              <CheckIcon />
              Completado
            </button>

            <button
              onClick={() => {
                const reason = prompt('Motivo de salto:')
                if (reason) markWaypointSkipped(currentWaypoint.pointId, reason)
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
            >
              <SkipIcon />
              Saltar
            </button>

            <button
              onClick={() => speak(currentWaypoint.address)}
              className="bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <VolumeIcon />
              Repetir dirección
            </button>

            <button
              onClick={announceNextWaypoint}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 py-3 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <NextIcon />
              Siguiente punto
            </button>
          </div>

          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Progreso</span>
              <span>{completedWaypoints.size} / {route.waypoints.length}</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${(completedWaypoints.size / route.waypoints.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

### 4.3 Real-time Status Tracking

```typescript
// src/features/routing/hooks/use-route-execution.ts

import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import type { GarbageRoute, RouteExecution } from '../types/vrp.types'

interface RouteExecutionStatus {
  routeId: number
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  completedPoints: number
  totalPoints: number
  skippedPoints: number
  failedPoints: number
  elapsedTimeSeconds: number
  estimatedRemainingSeconds: number
  currentLocation?: { lat: number; lng: number }
}

export function useRouteExecution(routeId: number) {
  const { data: execution, mutate } = useSWR<RouteExecution>(
    `/api/routing/execution/${routeId}`,
    fetcher,
    { refreshInterval: 5000 } // Poll every 5 seconds
  )

  const updateWaypointStatus = async (
    waypointId: string,
    status: 'completed' | 'skipped' | 'failed',
    notes?: string
  ) => {
    await fetch(`/api/routing/execution/${routeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ waypointId, status, notes }),
    })
    mutate()
  }

  const completeRoute = async () => {
    await fetch(`/api/routing/execution/${routeId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete' }),
    })
    mutate()
  }

  return {
    execution,
    updateWaypointStatus,
    completeRoute,
    isLoading: !execution && !error,
    error,
  }
}

// WebSocket subscription for real-time updates (future enhancement)
export function useRealtimeRouteUpdates(routeId: number, onUpdate: (execution: RouteExecution) => void) {
  useEffect(() => {
    // Future: Implement WebSocket connection
    // const ws = new WebSocket(`${process.env.NEXT_PUBLIC_WS_URL}/route/${routeId}`)
    // ws.onmessage = (event) => onUpdate(JSON.parse(event.data))

    // For now, poll with SWR
    const interval = setInterval(() => {
      fetcher(`/api/routing/execution/${routeId}`).then(onUpdate)
    }, 5000)

    return () => clearInterval(interval)
  }, [routeId, onUpdate])
}
```

### 4.4 Admin Scheduling Dashboard

```typescript
// src/features/routing/screens/admin-routing-screen.tsx

'use client'

import React, { useState } from 'react'
import useSWR from 'swr'
import { fetcher } from '@/lib/utils/fetcher'
import { OptimizedRouteMap } from '../components/optimized-route-map'
import type { GarbageRoute, OptimizationParams } from '../types/vrp.types'

const defaultParams: OptimizationParams = {
  constraints: {
    maxDistanceMeters: 15000,
    maxDurationSeconds: 14400,
    maxStopsPerRoute: 30,
    maxVolumeM3: 8,
    maxWeightKg: 3000,
    maxTravelTimeBetweenStopsSeconds: 600,
    peakHourAvoidance: true,
    peakHours: [
      { start: 7 * 60, end: 9 * 60 },  // 7-9 AM
      { start: 17 * 60, end: 19 * 60 }, // 5-7 PM
    ],
    serviceTimeBufferSeconds: 30,
  },
  algorithm: '2opt_hybrid',
  maxIterations: 1000,
  improvementThreshold: 0.01,
  mapboxProfile: 'driving-traffic',
  prioritizeBy: 'time_window',
  allowSkipLowPriority: false,
  skipThreshold: 20,
  timeWindowPenalty: 100,
  hardWindowBufferMinutes: 5,
}

export function AdminRoutingScreen() {
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null)
  const [selectedDay, setSelectedDay] = useState<string>('LUNES')
  const [selectedShift, setSelectedShift] = useState<'MANANA' | 'TARDE' | 'FURGON'>('MANANA')
  const [params, setParams] = useState<OptimizationParams>(defaultParams)
  const [isOptimizing, setIsOptimizing] = useState(false)

  const { data: routes } = useSWR('/api/routes', fetcher)
  const { data: optimizedRoutes, mutate: mutateRoutes } = useSWR<GarbageRoute[]>(
    selectedZoneId ? `/api/routing/optimized?zoneId=${selectedZoneId}` : null,
    fetcher
  )

  const handleOptimize = async () => {
    if (!selectedZoneId) return

    setIsOptimizing(true)
    try {
      const response = await fetch('/api/routing/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zoneId: selectedZoneId,
          day: selectedDay,
          shift: selectedShift,
          params,
        }),
      })

      if (!response.ok) throw new Error('Optimization failed')

      const result = await response.json()
      mutateRoutes()
      alert(`Ruta optimizada en ${result.metadata.computationTimeMs}ms`)
    } catch (error) {
      console.error('[OPTIMIZE]', error)
      alert('Error al optimizar ruta')
    } finally {
      setIsOptimizing(false)
    }
  }

  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Optimización de Rutas VRP</h1>
        <p className="text-slate-600 mt-1">
          Configure y genere rutas optimizadas para recolección de basura
        </p>
      </header>

      {/* Configuration panel */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Configuración de Optimización</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Zona</label>
            <select
              value={selectedZoneId ?? ''}
              onChange={(e) => setSelectedZoneId(e.target.value ? Number(e.target.value) : null)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Seleccionar zona</option>
              {routes?.map(r => (
                <option key={r.zone.id} value={r.zone.id}>{r.zone.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Día</label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'].map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Turno</label>
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(e.target.value as any)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="MANANA">Mañana</option>
              <option value="TARDE">Tarde</option>
              <option value="FURGON">Furgón</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Algoritmo</label>
            <select
              value={params.algorithm}
              onChange={(e) => setParams({ ...params, algorithm: e.target.value as any })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="nearest_neighbor">Nearest Neighbor</option>
              <option value="2opt_hybrid">2-opt Hybrid</option>
              <option value="genetic">Genetic Algorithm</option>
            </select>
          </div>
        </div>

        {/* Advanced options */}
        <details className="mb-4">
          <summary className="cursor-pointer text-sm font-medium text-cyan-700">
            Opciones avanzadas
          </summary>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-slate-600 mb-1">Distancia máx (m)</label>
              <input
                type="number"
                value={params.constraints.maxDistanceMeters}
                onChange={(e) => setParams({
                  ...params,
                  constraints: { ...params.constraints, maxDistanceMeters: Number(e.target.value) }
                })}
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Duración máx (s)</label>
              <input
                type="number"
                value={params.constraints.maxDurationSeconds}
                onChange={(e) => setParams({
                  ...params,
                  constraints: { ...params.constraints, maxDurationSeconds: Number(e.target.value) }
                })}
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Puntos máx</label>
              <input
                type="number"
                value={params.constraints.maxStopsPerRoute}
                onChange={(e) => setParams({
                  ...params,
                  constraints: { ...params.constraints, maxStopsPerRoute: Number(e.target.value) }
                })}
                className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Evitar horas pico</label>
              <input
                type="checkbox"
                checked={params.constraints.peakHourAvoidance}
                onChange={(e) => setParams({
                  ...params,
                  constraints: { ...params.constraints, peakHourAvoidance: e.target.checked }
                })}
                className="rounded"
              />
            </div>
          </div>
        </details>

        <button
          onClick={handleOptimize}
          disabled={!selectedZoneId || isOptimizing}
          className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-300 text-white px-6 py-3 rounded-lg font-semibold"
        >
          {isOptimizing ? 'Optimizando...' : 'Optimizar Ruta'}
        </button>
      </div>

      {/* Optimized routes list */}
      {optimizedRoutes && optimizedRoutes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {optimizedRoutes.map(route => (
            <div key={route.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-200">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">{route.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    route.status === 'optimized' ? 'bg-green-100 text-green-700' :
                    route.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {route.status}
                  </span>
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {route.waypoints.length} puntos • {Math.round(route.totalDistanceMeters / 1000)}km • {Math.round(route.totalDurationSeconds / 60)}min
                </div>
              </div>

              <div className="h-64">
                <OptimizedRouteMap route={route} />
              </div>

              <div className="p-4 bg-slate-50">
                <h4 className="text-sm font-medium mb-2">Instrucciones de navegación</h4>
                <ul className="text-xs text-slate-600 space-y-1">
                  {route.waypoints.slice(0, 5).map((wp, idx) => (
                    <li key={wp.pointId} className="flex items-start gap-2">
                      <span className="bg-cyan-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span>{wp.instructions || wp.address}</span>
                    </li>
                  ))}
                  {route.waypoints.length > 5 && (
                    <li className="text-slate-400 italic">
                      + {route.waypoints.length - 5} puntos más...
                    </li>
                  )}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

## 5. Error Handling & Alerts

### 5.1 Error Types and Handling Strategies

```typescript
// src/features/routing/types/errors.ts

export enum RoutingErrorType {
  MAPBOX_API_ERROR = 'MAPBOX_API_ERROR',
  CAPACITY_OVERFLOW = 'CAPACITY_OVERFLOW',
  SHIFT_TIME_EXCEEDED = 'SHIFT_TIME_EXCEEDED',
  TIME_WINDOW_INFEASIBLE = 'TIME_WINDOW_INFEASIBLE',
  NO_VALID_ROUTE = 'NO_VALID_ROUTE',
  DATABASE_ERROR = 'DATABASE_ERROR',
  OPTIMIZATION_TIMEOUT = 'OPTIMIZATION_TIMEOUT',
}

export interface RoutingError {
  type: RoutingErrorType
  message: string
  details?: Record<string, unknown>
  recoverable: boolean
  retryable: boolean
  fallbackAction?: string
}

export interface Alert {
  id: string
  type: 'capacity' | 'time' | 'traffic' | 'mechanical' | 'road_block'
  severity: 'info' | 'warning' | 'critical'
  title: string
  message: string
  routeId?: number
  waypointId?: string
  timestamp: Date
  acknowledged: boolean
}

// Error handlers

export function handleMapboxApiError(error: unknown, context: string): RoutingError {
  console.error(`[MAPBOX_API_ERROR] ${context}:`, error)

  const isRateLimit = (error as { status?: number })?.status === 429
  const isNetworkError = (error as { message?: string })?.message?.includes('fetch')

  return {
    type: RoutingErrorType.MAPBOX_API_ERROR,
    message: isRateLimit
      ? 'Mapbox API rate limit exceeded. Please retry later.'
      : isNetworkError
      ? 'Network error connecting to Mapbox. Check internet connection.'
      : 'Mapbox API error occurred.',
    details: { originalError: String(error), context },
    recoverable: true,
    retryable: !isRateLimit,
    fallbackAction: 'Use Haversine distance estimation as fallback',
  }
}

export function handleCapacityOverflow(
  pointId: string,
  requiredVolumeM3: number,
  requiredWeightKg: number,
  remainingVolumeM3: number,
  remainingWeightKg: number
): RoutingError {
  return {
    type: RoutingErrorType.CAPACITY_OVERFLOW,
    message: `Point ${pointId} exceeds remaining capacity: need ${requiredVolumeM3}m³/${requiredWeightKg}kg, have ${remainingVolumeM3}m³/${remainingWeightKg}kg`,
    details: {
      pointId,
      requiredVolumeM3,
      requiredWeightKg,
      remainingVolumeM3,
      remainingWeightKg,
    },
    recoverable: true,
    retryable: false,
    fallbackAction: 'Skip this point or split route',
  }
}

export function handleShiftTimeExceeded(
  estimatedDurationSeconds: number,
  shiftDurationSeconds: number
): RoutingError {
  return {
    type: RoutingErrorType.SHIFT_TIME_EXCEEDED,
    message: `Estimated route duration (${Math.round(estimatedDurationSeconds / 60)}min) exceeds shift duration (${Math.round(shiftDurationSeconds / 60)}min)`,
    details: {
      estimatedDurationSeconds,
      shiftDurationSeconds,
      overflowSeconds: estimatedDurationSeconds - shiftDurationSeconds,
    },
    recoverable: true,
    retryable: true,
    fallbackAction: 'Reduce stops, adjust time windows, or extend shift',
  }
}

export function handleTimeWindowInfeasible(
  pointId: string,
  earliestArrival: number,
  latestArrival: number,
  hardWindow: { start: number; end: number }
): RoutingError {
  return {
    type: RoutingErrorType.TIME_WINDOW_INFEASIBLE,
    message: `Point ${pointId} cannot satisfy hard time window: earliest ${earliestArrival}min, window [${hardWindow.start}, ${hardWindow.end}]`,
    details: {
      pointId,
      earliestArrival,
      latestArrival,
      hardWindow,
    },
    recoverable: false,
    retryable: true,
    fallbackAction: 'Reorder route or mark as soft window',
  }
}
```

### 5.2 API Route Error Handling

```typescript
// app/api/routing/optimize/route.ts

import { NextResponse } from 'next/server'
import { generateOptimizedRoute } from '@/features/routing/services/routing.service'
import { handleMapboxApiError, handleShiftTimeExceeded } from '@/features/routing/types/errors'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { zoneId, day, shift, params } = body

    if (!zoneId || !day || !shift) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: zoneId, day, shift' },
        { status: 400 }
      )
    }

    const result = await generateOptimizedRoute(zoneId, day, shift, params)

    if (!result.success) {
      return NextResponse.json(result, { status: 422 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('[API_ROUTING_OPTIMIZE]', error)

    const routingError = handleMapboxApiError(error, 'route optimization')

    return NextResponse.json(
      {
        success: false,
        error: routingError.message,
        recoverable: routingError.recoverable,
        fallbackAction: routingError.fallbackAction,
      },
      { status: 500 }
    )
  }
}

// app/api/routing/execution/[routeId]/route.ts

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { RouteStatus } from '@/app/generated/prisma/client'

export async function GET(req: Request, { params }: { params: Promise<{ routeId: string }> }) {
  try {
    const { routeId } = await params

    const execution = await prisma.routeExecution.findUnique({
      where: { assignedRouteId: parseInt(routeId) },
    })

    if (!execution) {
      return NextResponse.json(
        { success: false, error: 'Execution not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, execution })
  } catch (error) {
    console.error('[API_ROUTING_EXECUTION_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ routeId: string }> }) {
  try {
    const { routeId } = await params
    const body = await req.json()
    const { waypointId, status, notes } = body

    const execution = await prisma.routeExecution.findUnique({
      where: { assignedRouteId: parseInt(routeId) },
    })

    if (!execution) {
      return NextResponse.json(
        { success: false, error: 'Execution not found' },
        { status: 404 }
      )
    }

    const executedWaypoints = JSON.parse(execution.executedWaypoints as string) as any[]
    const waypointIndex = executedWaypoints.findIndex((wp: any) => wp.waypointId === waypointId)

    if (waypointIndex === -1) {
      executedWaypoints.push({ waypointId, status, notes, timestamp: new Date() })
    } else {
      executedWaypoints[waypointIndex] = { ...executedWaypoints[waypointIndex], status, notes, timestamp: new Date() }
    }

    await prisma.routeExecution.update({
      where: { id: execution.id },
      data: {
        executedWaypoints: executedWaypoints as any,
        skippedCount: executedWaypoints.filter((wp: any) => wp.status === 'skipped').length,
        failedCount: executedWaypoints.filter((wp: any) => wp.status === 'failed').length,
      },
    })

    // Update associated AssignedRoute status if needed
    const skippedOrFailed = executedWaypoints.filter((wp: any) =>
      wp.status === 'skipped' || wp.status === 'failed'
    ).length

    if (skippedOrFailed > executedWaypoints.length * 0.3) {
      // More than 30% issues - flag for review
      await prisma.assignedRoute.update({
        where: { id: parseInt(routeId) },
        data: { status: RouteStatus.IN_PROGRESS },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[API_ROUTING_EXECUTION_PATCH]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
```

### 5.3 Recovery Mechanisms

```typescript
// src/features/routing/services/recovery.service.ts

export async function recoverFailedPoint(
  routeId: number,
  failedWaypointId: string,
  reason: string
): Promise<{ success: boolean; recoveryAction?: string }> {
  // Log the failure
  await prisma.incident.create({
    data: {
      title: `Recolección fallida en punto ${failedWaypointId}`,
      description: reason,
      type: 'MISSED_COLLECTION',
      status: 'PENDING',
      routeId,
    },
  })

  // Check if point can be rescheduled
  const collectionPoint = await prisma.collectionPoint.findUnique({
    where: { id: failedWaypointId },
    include: { route: { include: { zone: true } } },
  })

  if (!collectionPoint) {
    return { success: false, recoveryAction: 'Punto no encontrado' }
  }

  // Update frequency tracking
  await prisma.collectionPoint.update({
    where: { id: failedWaypointId },
    data: {
      lastServiced: null,  // Clear to indicate failure
      frequencyType: 'INTER_DAY',  // Escalate to more frequent
    },
  })

  // Suggest recovery action
  const nextSchedule = await prisma.schedule.findFirst({
    where: { zoneId: collectionPoint.route.zoneId },
    orderBy: { startTime: 'asc' },
  })

  if (nextSchedule) {
    return {
      success: true,
      recoveryAction: `Punto agregado a lista de recuperación para próximo turno: ${nextSchedule.day} ${nextSchedule.shift}`,
    }
  }

  return { success: true, recoveryAction: 'Punto marcado para revisión manual' }
}

export async function handleCapacityOverflowRecovery(
  routeId: number,
  overflowPointIds: string[]
): Promise<void> {
  // Find alternative route with capacity
  const alternativeRoutes = await prisma.route.findMany({
    where: {
      zoneId: (await prisma.route.findUnique({ where: { id: routeId } }))?.zoneId,
      isActive: true,
    },
    include: {
      collectionPoints: {
        where: {
          isActive: true,
          id: { notIn: overflowPointIds },
        },
      },
    },
  })

  for (const altRoute of alternativeRoutes) {
    const usedVolume = altRoute.collectionPoints.reduce((sum, cp) => sum + cp.estimatedVolumeM3, 0)
    const remainingCapacity = 8 - usedVolume  // maxVolumeM3 = 8

    if (remainingCapacity > 0) {
      // Notify admin of overflow and available capacity
      console.log(`[RECOVERY] Route ${altRoute.id} has ${remainingCapacity}m³ available capacity`)
      break
    }
  }

  // Create alert for manual intervention
  await prisma.alert.create({
    data: {
      title: 'Desbordamiento de capacidad en ruta',
      message: `Ruta ${routeId} excedió capacidad. ${overflowPointIds.length} puntos requieren reagendamiento.`,
    },
  })
}
```

---

## 6. Implementation Guide

### 6.1 New Directory Structure

```
src/features/
  routing/
    actions/
      optimize-route.ts        # Server Action
      update-waypoint-status.ts
    components/
      optimized-route-map.tsx
      driver-navigation.tsx
      admin-routing-dashboard.tsx
    hooks/
      use-route-execution.ts
      use-realtime-updates.ts
    schemas/
      vrp.schema.ts            # Zod schemas
    services/
      osrm.service.ts         # OSRM API calls (replaces mapbox.service.ts)
      optimization.service.ts # Algorithm implementation
      routing.service.ts      # Main orchestration
      recovery.service.ts     # Error recovery
    types/
      vrp.types.ts            # Core interfaces
      errors.ts               # Error types
    screens/
      admin-routing-screen.tsx
      driver-navigation-screen.tsx
```

### 6.2 API Routes

```
app/api/
  routing/
    optimize/route.ts         # POST - Generate optimized route
    execution/[routeId]/route.ts  # GET/PATCH - Route execution status
    matrix/route.ts           # POST - Calculate distance matrix
```

### 6.3 Key Integration Points

1. **Existing Route model** → Extend with CollectionPoint model
2. **Existing Schedule model** → Use for time window constraints
3. **Existing Zone model** → Use for zone filtering and bounds
4. **Existing Waypoint model** → Link to CollectionPoint
5. **AssignedRoute model** → Link to RouteExecution

### 6.4 Environment Variables

```env
# .env.local
MAPBOX_TOKEN=pk.xxxxxxxxxxxxxx
DATABASE_URL=postgresql://...
NEXT_PUBLIC_WS_URL=wss://your-app.vercel.app
```

### 6.5 Testing Checklist

- [ ] Distance matrix generation with OSRM
- [ ] Nearest neighbor construction produces valid route
- [ ] 2-opt improvement respects capacity constraints
- [ ] Time window violations are properly flagged
- [ ] Driver navigation updates status correctly
- [ ] Admin dashboard reflects real-time status
- [ ] Capacity overflow triggers recovery flow
- [ ] Shift time exceeded generates warning alert

---

*Document Version: 1.0*  
*Generated for SIRSS-GAU Project*