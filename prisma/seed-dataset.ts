import 'dotenv/config'
import { prisma } from '../lib/prisma'
import fs from 'fs'
import path from 'path'

function parseCSV(text: string) {
  const lines = text.split('\n').filter(l => l.trim() !== '')
  const result = []
  for (let i = 1; i < lines.length; i++) { // Empezamos en 1 para saltar headers
    const line = lines[i]
    let cols = []
    let current = ''
    let inQuotes = false
    for (let char of line) {
      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === ',' && !inQuotes) {
        cols.push(current)
        current = ''
      } else {
        current += char
      }
    }
    cols.push(current)
    result.push(cols)
  }
  return result
}

async function main() {
  console.log('Borrando datos antiguos de Dataset...')
  await prisma.dataset.deleteMany()

  const filePath = path.join(process.cwd(), 'dataset.csv')
  if (!fs.existsSync(filePath)) {
    console.error(`Archivo no encontrado: ${filePath}`)
    process.exit(1)
  }
  const content = fs.readFileSync(filePath, 'utf-8')
  
  const rows = parseCSV(content)

  console.log(`Leídas ${rows.length} filas del archivo dataset.csv. Importando...`)

  for (const row of rows) {
    if (row.length < 10) continue // Ignorar filas incompletas

    // id,zona,turno,dias,orden,punto_salida,punto_llegada,hora_salida,hora_llegada,campaneo,observaciones
    const id = parseInt(row[0])
    const zona = row[1]?.trim() || ''
    const turno = row[2]?.trim() || ''
    const dias = row[3]?.trim() || ''
    const orden = parseInt(row[4]) || 1
    const punto_salida = row[5]?.trim() || ''
    const punto_llegada = row[6]?.trim() || ''
    const hora_salida = row[7]?.trim() || ''
    const hora_llegada = row[8]?.trim() || ''
    const campaneo = parseInt(row[9]) || 0
    const observaciones = row[10]?.trim() || null

    await prisma.dataset.create({
      data: {
        id: isNaN(id) ? undefined : id, // Si no tiene ID válido, que autoincremente
        zona,
        turno,
        dias,
        orden,
        punto_salida,
        punto_llegada,
        hora_salida,
        hora_llegada,
        campaneo,
        observaciones
      }
    })
  }

  console.log('Importación de Dataset completada con éxito.')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
