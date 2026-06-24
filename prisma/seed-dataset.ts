/**
 * seed-dataset.ts
 * Pobla las tablas Zone, Route, Schedule y Waypoint desde dataset.csv.
 * Elimina todos los datos existentes en esas tablas antes de insertar.
 *
 * Uso: npx tsx prisma/seed-dataset.ts
 */

import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

dotenv.config({ path: path.join(process.cwd(), '.env') })

const adapter = new PrismaPg(process.env.DATABASE_URL!)
const prisma = new PrismaClient({ adapter })

// ---------------------------------------------------------------------------
// Utilidades CSV
// ---------------------------------------------------------------------------

/** Parser CSV simple que respeta campos entre comillas con comas internas */
function parseCSVLine(line: string): string[] {
  const fields: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current.trim())
  return fields
}

function parseCSV(content: string): string[][] {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map(parseCSVLine)
}

// ---------------------------------------------------------------------------
// Mapeos
// ---------------------------------------------------------------------------

/** CSV "turno" → Schedule.shift (string libre en el schema) */
function mapShift(turno: string): string {
  const map: Record<string, string> = {
    'MAÑANA': 'MANANA',
    TARDE: 'TARDE',
    FURGON: 'FURGON',
    DOMINGO: 'DOMINGO',
    NOCHE: 'NOCHE',
  }
  return map[turno] ?? turno
}

/** String de día → valor del enum Day de Prisma */
const DAY_MAP: Record<string, string> = {
  LUNES: 'LUNES',
  MARTES: 'MARTES',
  MIERCOLES: 'MIERCOLES',
  MIÉRCOLES: 'MIERCOLES',
  JUEVES: 'JUEVES',
  VIERNES: 'VIERNES',
  SABADO: 'SABADO',
  SÁBADO: 'SABADO',
  DOMINGO: 'DOMINGO',
}

/**
 * Convierte el campo `dias` a un array de valores del enum Day.
 * Maneja: "LUNES,MIERCOLES,VIERNES", "DOMINGO Y LUNES", "LUNES A DOMINGO"
 */
function parseDays(diasStr: string): string[] {
  // Casos especiales con texto libre
  if (diasStr.toUpperCase() === 'LUNES A DOMINGO') {
    return ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']
  }
  if (diasStr.toUpperCase() === 'DOMINGO Y LUNES') {
    return ['DOMINGO', 'LUNES']
  }
  // Caso normal separado por comas
  return diasStr
    .split(',')
    .map((d) => DAY_MAP[d.trim().toUpperCase()])
    .filter(Boolean)
}

/** Devuelve "HH:MM" o "00:00" si el valor está vacío */
function safeTime(t: string): string {
  return t && t.trim() ? t.trim() : '00:00'
}

// ---------------------------------------------------------------------------
// Estructura interna
// ---------------------------------------------------------------------------

interface ParsedRow {
  csvId: number
  zona: string
  turno: string
  dias: string
  orden: number
  puntoSalida: string
  puntoLlegada: string
  horaSalida: string
  horaLlegada: string
  campaneo: boolean
  observaciones: string
  /** Subzona solo presente en TURNO DOMINICAL y TURNO NOCHE */
  subzona?: string
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  SEED desde dataset.csv')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  // ── 1. Limpiar tablas (orden inverso de FK) ──────────────────────────────
  console.log('🧹 Eliminando datos existentes...')
  await prisma.waypoint.deleteMany()
  console.log('   ✓ Waypoint')
  await prisma.assignedRoute.deleteMany()
  console.log('   ✓ AssignedRoute')
  await prisma.route.deleteMany()
  console.log('   ✓ Route')
  await prisma.schedule.deleteMany()
  console.log('   ✓ Schedule')
  await prisma.zone.deleteMany()
  console.log('   ✓ Zone')

  // ── 2. Leer y parsear CSV ────────────────────────────────────────────────
  const csvPath = path.join(process.cwd(), 'dataset.csv')
  const content = fs.readFileSync(csvPath, 'utf-8')
  const rows = parseCSV(content)
  const dataRows = rows.slice(1) // omitir cabecera

  console.log(`\n📂 CSV cargado: ${dataRows.length} filas de datos\n`)

  const parsed: ParsedRow[] = []

  for (const row of dataRows) {
    if (row.length < 2) continue

    const zona = row[1]
    // TURNO DOMINICAL y TURNO NOCHE tienen una columna extra (subzona) desplazada
    const isShifted = zona === 'TURNO DOMINICAL' || zona === 'TURNO NOCHE'

    if (isShifted) {
      // id | zona | turno | dias | SUBZONA(extra) | orden | p_salida | p_llegada | h_salida | h_llegada | campaneo | obs
      parsed.push({
        csvId: parseInt(row[0]) || 0,
        zona: row[1],
        turno: row[2],
        dias: row[3],
        subzona: row[4] || undefined,
        orden: parseInt(row[5]) || 0,
        puntoSalida: row[6] || '',
        puntoLlegada: row[7] || '',
        horaSalida: safeTime(row[8]),
        horaLlegada: safeTime(row[9]),
        campaneo: row[10] === '1',
        observaciones: row[11] || '',
      })
    } else {
      // id | zona | turno | dias | orden | p_salida | p_llegada | h_salida | h_llegada | campaneo | obs
      parsed.push({
        csvId: parseInt(row[0]) || 0,
        zona: row[1],
        turno: row[2],
        dias: row[3],
        orden: parseInt(row[4]) || 0,
        puntoSalida: row[5] || '',
        puntoLlegada: row[6] || '',
        horaSalida: safeTime(row[7]),
        horaLlegada: safeTime(row[8]),
        campaneo: row[9] === '1',
        observaciones: row[10] || '',
      })
    }
  }

  // ── 3. Crear Zones ───────────────────────────────────────────────────────
  const uniqueZoneNames = [...new Set(parsed.map((r) => r.zona))]
  console.log(`🗺️  Creando ${uniqueZoneNames.length} zonas...`)

  const zoneMap = new Map<string, number>()
  for (const name of uniqueZoneNames) {
    const zone = await prisma.zone.create({ data: { name } })
    zoneMap.set(name, zone.id)
    console.log(`   ✓ Zone "${name}" (id=${zone.id})`)
  }

  // ── 4. Agrupar filas por (zona, turno, dias, subzona) → Route ───────────
  const routeGroups = new Map<string, ParsedRow[]>()
  for (const row of parsed) {
    const key = `${row.zona}||${row.turno}||${row.dias}||${row.subzona ?? ''}`
    if (!routeGroups.has(key)) routeGroups.set(key, [])
    routeGroups.get(key)!.push(row)
  }

  console.log(`\n🛣️  Creando ${routeGroups.size} rutas + waypoints + schedules...`)

  const createdScheduleKeys = new Set<string>()
  let totalRoutes = 0
  let totalSchedules = 0
  let totalWaypoints = 0

  for (const [key, groupRows] of routeGroups) {
    const [zona, turno, dias, subzona] = key.split('||')
    const zoneId = zoneMap.get(zona)!
    const shift = mapShift(turno)

    // Nombre descriptivo de la ruta
    const routeName = subzona
      ? `${zona} · ${subzona} · ${shift} · ${dias}`
      : `${zona} · ${shift} · ${dias}`

    // ── 4a. Route ──────────────────────────────────────────────────────────
    const route = await prisma.route.create({
      data: {
        name: routeName,
        zoneId,
        description: [
          `Turno: ${turno}`,
          `Días: ${dias}`,
          subzona ? `Sub-zona: ${subzona}` : null,
        ]
          .filter(Boolean)
          .join(' | '),
        isActive: true,
      },
    })
    totalRoutes++

    // ── 4b. Schedules (uno por día del grupo, sin duplicar) ───────────────
    const days = parseDays(dias)
    const sortedRows = [...groupRows].sort((a, b) => a.orden - b.orden)
    const firstRow = sortedRows[0]
    const lastRow = sortedRows[sortedRows.length - 1]

    for (const day of days) {
      const schedKey = `${zoneId}|${day}|${shift}`
      if (!createdScheduleKeys.has(schedKey)) {
        try {
          await prisma.schedule.create({
            data: {
              zoneId,
              day: day as any,
              shift,
              startTime: firstRow.horaSalida,
              endTime: lastRow.horaLlegada,
              referenceStreet: firstRow.puntoSalida || null,
              referencePoint: lastRow.puntoLlegada || null,
              serviceLabel: routeName,
            },
          })
          createdScheduleKeys.add(schedKey)
          totalSchedules++
        } catch {
          // Conflicto unique → ya existe, se ignora
        }
      }
    }

    // ── 4c. Waypoints ──────────────────────────────────────────────────────
    for (const row of sortedRows) {
      const address = row.puntoLlegada
        ? `${row.puntoSalida} → ${row.puntoLlegada}`
        : row.puntoSalida

      await prisma.waypoint.create({
        data: {
          routeId: route.id,
          order: row.orden,
          lat: 0,
          lng: 0,
          address: address || null,
        },
      })
      totalWaypoints++
    }

    console.log(`   ✓ "${routeName}" — ${sortedRows.length} waypoints`)
  }

  // ── 5. Resumen ───────────────────────────────────────────────────────────
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('  ✅ SEED COMPLETADO')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`  Zones:     ${zoneMap.size}`)
  console.log(`  Routes:    ${totalRoutes}`)
  console.log(`  Schedules: ${totalSchedules}`)
  console.log(`  Waypoints: ${totalWaypoints}`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
