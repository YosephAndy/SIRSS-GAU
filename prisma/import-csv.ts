/**
 * import-csv.ts
 * Lee dataset.csv y lo normaliza en las tablas Zone, Route, Waypoint y Schedule.
 * Limpia los datos existentes antes de importar.
 *
 * Uso: npx tsx prisma/import-csv.ts
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { Day } from '@/app/generated/prisma/client'

// ---------------------------------------------------------------------------
// CSV Parser — maneja campos entre comillas con comas internas
// ---------------------------------------------------------------------------
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

// ---------------------------------------------------------------------------
// Mapeo de texto → enum Day
// ---------------------------------------------------------------------------
const DAY_MAP: Record<string, Day> = {
  LUNES: Day.LUNES,
  MARTES: Day.MARTES,
  MIERCOLES: Day.MIERCOLES,
  JUEVES: Day.JUEVES,
  VIERNES: Day.VIERNES,
  SABADO: Day.SABADO,
  DOMINGO: Day.DOMINGO,
}

const ALL_DAYS: Day[] = [
  Day.LUNES, Day.MARTES, Day.MIERCOLES,
  Day.JUEVES, Day.VIERNES, Day.SABADO, Day.DOMINGO,
]

/**
 * Convierte el string de días del CSV en un array de enum Day.
 * Soporta: "LUNES,MIERCOLES,VIERNES" | "MARTES,JUEVES,SABADO" |
 *           "DOMINGO Y LUNES" | "LUNES A DOMINGO" | "DOMINGO" | "MAÑANA"
 */
function parseDays(diasStr: string): Day[] {
  if (!diasStr || diasStr.trim() === '') return []

  const s = diasStr.trim().toUpperCase()

  // "LUNES A DOMINGO" → todos los días
  if (s.includes(' A ') && s.includes('DOMINGO')) return ALL_DAYS

  // "DOMINGO Y LUNES" → split por " Y "
  if (s.includes(' Y ')) {
    return s.split(' Y ')
      .map(d => DAY_MAP[d.trim()])
      .filter((d): d is Day => !!d)
  }

  // "LUNES,MIERCOLES,VIERNES" → split por ","
  if (s.includes(',')) {
    return s.split(',')
      .map(d => DAY_MAP[d.trim()])
      .filter((d): d is Day => !!d)
  }

  // Día único
  const single = DAY_MAP[s]
  return single ? [single] : []
}

// ---------------------------------------------------------------------------
// Tipo interno para una fila normalizada del CSV
// ---------------------------------------------------------------------------
interface CsvRow {
  csvId: number
  zona: string        // zona geográfica o tipo de operación
  turno: string       // MAÑANA, TARDE, NOCHE, etc.
  dias: string        // string original de días
  orden: number       // número de secuencia dentro de la ruta
  punto_salida: string
  punto_llegada: string
  hora_salida: string
  hora_llegada: string
  campaneo: boolean
  observaciones: string
}

/**
 * Parsea una línea del CSV manejando dos formatos:
 *
 * Formato estándar (11 cols):
 *   id, zona, turno, dias, orden, punto_salida, punto_llegada,
 *   hora_salida, hora_llegada, campaneo, observaciones
 *
 * Formato extendido (12 cols) — TURNO DOMINICAL / TURNO NOCHE con zona real:
 *   id, tipo_turno, turno, dias, zona_real, orden, punto_salida, punto_llegada,
 *   hora_salida, hora_llegada, campaneo, observaciones
 */
function parseLine(cols: string[]): CsvRow | null {
  if (cols.length < 11) return null

  // Detectamos formato extendido: la col[4] es una zona real ("ZONA XX")
  const isExtended = cols.length >= 12 && cols[4] && cols[4].toUpperCase().startsWith('ZONA')

  if (isExtended) {
    return {
      csvId: parseInt(cols[0]) || 0,
      zona: cols[4],          // zona real (ZONA 01, ZONA 02, …)
      turno: cols[2],          // NOCHE / MAÑANA / DOMINGO
      dias: cols[3],           // "DOMINGO Y LUNES" | "LUNES A DOMINGO" | "MAÑANA"
      orden: parseInt(cols[5]) || 0,
      punto_salida: cols[6] || '',
      punto_llegada: cols[7] || '',
      hora_salida: cols[8] || '',
      hora_llegada: cols[9] || '',
      campaneo: cols[10] === '1',
      observaciones: cols[11] || '',
    }
  }

  // Formato estándar
  return {
    csvId: parseInt(cols[0]) || 0,
    zona: cols[1],
    turno: cols[2],
    dias: cols[3],
    orden: parseInt(cols[4]) || 0,
    punto_salida: cols[5] || '',
    punto_llegada: cols[6] || '',
    hora_salida: cols[7] || '',
    hora_llegada: cols[8] || '',
    campaneo: cols[9] === '1',
    observaciones: cols[10] || '',
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log('🗑️  Limpiando base de datos existente...')

  // Respeta el orden de las FK para no violar restricciones
  await prisma.schedule.deleteMany()
  await prisma.waypoint.deleteMany()
  await prisma.assignedRoute.deleteMany()
  await prisma.route.deleteMany()
  await prisma.zone.deleteMany()

  console.log('✅ Base de datos limpia\n')

  // ---------------------------------------------------------------------------
  // Leer y parsear CSV
  // ---------------------------------------------------------------------------
  const csvPath = path.join(process.cwd(), 'dataset.csv')
  const content = fs.readFileSync(csvPath, 'utf-8')
  const lines = content.split('\n').filter(l => l.trim() !== '')

  const rows: CsvRow[] = []

  for (let i = 1; i < lines.length; i++) { // i=0 es el header
    const cols = parseCSVLine(lines[i])
    const row = parseLine(cols)
    if (row) rows.push(row)
  }

  console.log(`📊 ${rows.length} filas parseadas del CSV`)

  // ---------------------------------------------------------------------------
  // Agrupar filas → clave única por (zona + turno + dias)
  // Cada grupo representa UNA ruta con sus segmentos en orden
  // ---------------------------------------------------------------------------
  const groups = new Map<string, CsvRow[]>()

  for (const row of rows) {
    const key = `${row.zona}|||${row.turno}|||${row.dias}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(row)
  }

  // Ordenar cada grupo por número de orden
  for (const groupRows of groups.values()) {
    groupRows.sort((a, b) => a.orden - b.orden)
  }

  console.log(`🗂️  ${groups.size} rutas únicas identificadas\n`)

  // ---------------------------------------------------------------------------
  // Crear Zonas (upsert para evitar duplicados)
  // ---------------------------------------------------------------------------
  const zoneNames = new Set<string>()
  for (const groupRows of groups.values()) {
    zoneNames.add(groupRows[0].zona)
  }

  const zoneMap = new Map<string, number>() // nombre → id

  for (const zoneName of zoneNames) {
    const zone = await prisma.zone.upsert({
      where: { name: zoneName },
      update: {},
      create: { name: zoneName },
    })
    zoneMap.set(zoneName, zone.id)
    console.log(`📍 Zona: ${zoneName} (id=${zone.id})`)
  }

  // ---------------------------------------------------------------------------
  // Crear Rutas, Waypoints y Schedules
  // ---------------------------------------------------------------------------
  let routeCount = 0
  let waypointCount = 0
  let scheduleCount = 0
  let skippedSchedules = 0

  for (const [, groupRows] of groups) {
    const firstRow = groupRows[0]
    const lastRow = groupRows[groupRows.length - 1]
    const zoneId = zoneMap.get(firstRow.zona)!

    // Nombre descriptivo de la ruta
    const routeName = `${firstRow.zona} - ${firstRow.turno} (${firstRow.dias})`

    // --- Crear Route ---
    const route = await prisma.route.create({
      data: {
        name: routeName,
        zoneId,
        description: firstRow.observaciones || null,
        isActive: true,
      },
    })
    routeCount++

    // --- Crear Waypoints ---
    // Cada fila del grupo aporta su punto_salida como waypoint
    for (const row of groupRows) {
      if (row.punto_salida.trim() === '') continue

      await prisma.waypoint.create({
        data: {
          routeId: route.id,
          order: row.orden,
          lat: null,
          lng: null,
          address: row.punto_salida,
          campaneo: row.campaneo,
          notes: row.observaciones || null,
        },
      })
      waypointCount++
    }

    // Agregar el último punto_llegada como waypoint final
    if (lastRow.punto_llegada.trim() !== '') {
      await prisma.waypoint.create({
        data: {
          routeId: route.id,
          order: lastRow.orden + 1,
          lat: null,
          lng: null,
          address: lastRow.punto_llegada,
          campaneo: false,
          notes: 'Punto final de ruta',
        },
      })
      waypointCount++
    }

    // --- Crear Schedules (uno por día) ---
    const days = parseDays(firstRow.dias)

    // Si no se pudo parsear días (ej: "MAÑANA" en TURNO DOMINICAL),
    // intentamos mapear el campo turno como día
    const effectiveDays = days.length > 0
      ? days
      : parseDays(firstRow.turno)  // fallback

    for (const day of effectiveDays) {
      try {
        await prisma.schedule.create({
          data: {
            routeId: route.id,
            zoneId,
            day,
            shift: firstRow.turno,
            startTime: firstRow.hora_salida || '00:00',
            endTime: lastRow.hora_llegada || '00:00',
          },
        })
        scheduleCount++
      } catch {
        // @@unique([routeId, day]) — ignorar duplicados
        skippedSchedules++
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Resumen final
  // ---------------------------------------------------------------------------
  console.log('\n✅ Importación completada exitosamente:')
  console.log(`   📍 Zonas creadas:      ${zoneNames.size}`)
  console.log(`   🛣️  Rutas creadas:      ${routeCount}`)
  console.log(`   📌 Waypoints creados:  ${waypointCount}`)
  console.log(`   🗓️  Horarios creados:   ${scheduleCount}`)
  if (skippedSchedules > 0) {
    console.log(`   ⚠️  Horarios omitidos:  ${skippedSchedules} (duplicados)`)
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('❌ Error durante la importación:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
