import { prisma } from '@/lib/prisma'

async function deleteAllRoutes() {
  console.log('Eliminando rutas, waypoints y horarios...\n')

  const deletedWaypoints = await prisma.waypoint.deleteMany({})
  console.log(`Waypoints eliminados: ${deletedWaypoints.count}`)

  const deletedRoutes = await prisma.route.deleteMany({})
  console.log(`Rutas eliminadas: ${deletedRoutes.count}`)

  const deletedSchedules = await prisma.schedule.deleteMany({})
  console.log(`Horarios eliminados: ${deletedSchedules.count}`)

  const deletedZones = await prisma.zone.deleteMany({
    where: {
      name: {
        in: ['ZONA 01', 'ZONA 02', 'ZONA 03', 'ZONA 04', 'ZONA 05', 'REPECHAJE', 'Wanchaq']
      }
    }
  })
  console.log(`Zonas eliminadas: ${deletedZones.count}`)

  console.log('\n=== Eliminacion completada ===')
}

deleteAllRoutes()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
