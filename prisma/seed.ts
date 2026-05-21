import { Day, PrismaClient } from '../app/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  throw new Error('Missing DATABASE_URL environment variable for Prisma adapter')
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(databaseUrl),
})

async function main() {
  const roles = ['ADMIN', 'DRIVER', 'CITIZEN']

  console.log('Iniciando el sembrado de datos (seed)...')

  for (const roleName of roles) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    })
    console.log(`Rol verificado/creado: ${role.name}`)
  }

  const zoneName = 'Wanchaq'
  let wanchaq = await prisma.zone.findUnique({ where: { name: zoneName } })
  if (!wanchaq) {
    wanchaq = await prisma.zone.create({
      data: {
        name: zoneName,
        geometry: {
          type: 'Point',
          coordinates: [-71.978, -13.52],
        },
      },
    })
    console.log(`Zona creada: ${wanchaq.name}`)
  } else {
    console.log(`Zona existente: ${wanchaq.name}`)
  }

  const routeName = 'Ruta Wanchaq 1'
  let route = await prisma.route.findFirst({
    where: { name: routeName, zoneId: wanchaq.id },
  })

  if (!route) {
    route = await prisma.route.create({
      data: {
        name: routeName,
        zoneId: wanchaq.id,
        description: 'Ruta de ejemplo que recorre calles principales de Wanchaq',
      },
    })
    console.log(`Ruta creada: ${route.name}`)
  } else {
    console.log(`Ruta existente: ${route.name}`)
  }

  const sampleWaypoints = [
    { order: 1, lat: -13.521, lng: -71.9775, address: 'Av. El Sol' },
    { order: 2, lat: -13.5205, lng: -71.9782, address: 'Calle Maruri' },
    { order: 3, lat: -13.5198, lng: -71.9788, address: 'Jr. Mariscal' },
  ]

  for (const wp of sampleWaypoints) {
    const exists = await prisma.waypoint.findFirst({
      where: { routeId: route.id, order: wp.order },
    })

    if (!exists) {
      await prisma.waypoint.create({
        data: {
          routeId: route.id,
          order: wp.order,
          lat: wp.lat,
          lng: wp.lng,
          address: wp.address,
        },
      })
      console.log(`Waypoint creado: ${wp.address}`)
    }
  }

  const days = [Day.LUNES, Day.MARTES, Day.MIERCOLES, Day.JUEVES, Day.VIERNES]
  for (const day of days) {
    const exists = await prisma.schedule.findFirst({
      where: { zoneId: wanchaq.id, day },
    })

    if (!exists) {
      await prisma.schedule.create({
        data: {
          zoneId: wanchaq.id,
          day,
          startTime: '08:00',
          endTime: '10:00',
        },
      })
      console.log(`Horario creado para ${day} en ${wanchaq.name}`)
    }
  }

  console.log('Sembrado completado exitosamente.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('Error en el seed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
