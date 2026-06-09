import 'dotenv/config'
import { Day } from '../app/generated/prisma/client'
import { prisma } from '../lib/prisma'// Polygon of the Wanchaq District, moved from hardcoded frontend code
const WANCHAQ_POLYGON = {
  type: 'Feature',
  properties: { name: 'Distrito de Wanchaq' },
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [-71.9737255, -13.519822], [-71.973704, -13.5199732], [-71.9734318, -13.5210829],
      [-71.9733781, -13.5212733], [-71.973147, -13.5221704], [-71.9731269, -13.5222584],
      [-71.9730712, -13.5223822], [-71.9726669, -13.5239869], [-71.9726253, -13.5241955],
      [-71.9725973, -13.5243102], [-71.9725771, -13.5243872], [-71.9724403, -13.5249166],
      [-71.972389, -13.5250334], [-71.9722096, -13.5254421], [-71.9712817, -13.5270752],
      [-71.9710995, -13.5273809], [-71.9704356, -13.5284687], [-71.9692874, -13.5305177],
      [-71.9687517, -13.5313751], [-71.9688463, -13.5316326], [-71.9687575, -13.5318627],
      [-71.9682016, -13.5322114], [-71.9679346, -13.5326564], [-71.9672433, -13.5338748],
      [-71.9669337, -13.5338713], [-71.9662069, -13.5340543], [-71.9661231, -13.5340682],
      [-71.9637535, -13.5346682], [-71.9636027, -13.5346865], [-71.9632205, -13.5347556],
      [-71.9623189, -13.5349703], [-71.9613862, -13.5353792], [-71.9604261, -13.5358097],
      [-71.960341, -13.535984], [-71.9599936, -13.5363721], [-71.959774, -13.5368886],
      [-71.9596682, -13.5369865], [-71.9595549, -13.5370485], [-71.9594155, -13.5371082],
      [-71.9593222, -13.5371201], [-71.9591793, -13.5371295], [-71.9588288, -13.5371228],
      [-71.958637, -13.5370707], [-71.9585315, -13.5369975], [-71.9584073, -13.5369016],
      [-71.9580469, -13.536586], [-71.9576536, -13.5362215], [-71.9573084, -13.536203],
      [-71.9552345, -13.5371746], [-71.9546473, -13.5374162], [-71.9533829, -13.537166],
      [-71.953108, -13.5372269], [-71.9530147, -13.5372476], [-71.9528623, -13.5372813],
      [-71.9526124, -13.5373367], [-71.9525274, -13.5373555], [-71.9510567, -13.5379511],
      [-71.9500939, -13.5384785], [-71.9493399, -13.5386132], [-71.9484273, -13.5388877],
      [-71.9475812, -13.5390498], [-71.9471617, -13.5392012], [-71.9464716, -13.5395489],
      [-71.9456767, -13.5397588], [-71.9443433, -13.5400193], [-71.9430866, -13.5402517],
      [-71.9422686, -13.540413], [-71.9413644, -13.5405852], [-71.9406075, -13.5401154],
      [-71.9401191, -13.5402031], [-71.939138, -13.5397059], [-71.9387469, -13.537492],
      [-71.9385407, -13.5363243], [-71.9390994, -13.5349905], [-71.9402396, -13.5302035],
      [-71.9410248, -13.5284393], [-71.9410698, -13.5281028], [-71.940963, -13.5278013],
      [-71.9410312, -13.5278084], [-71.9417434, -13.5278304], [-71.9430381, -13.5276761],
      [-71.9432486, -13.5276514], [-71.943511, -13.527626], [-71.9468554, -13.5271687],
      [-71.9486162, -13.5266612], [-71.9494815, -13.5263928], [-71.953853, -13.525038],
      [-71.9548971, -13.5247144], [-71.9604191, -13.5230116], [-71.9611244, -13.5228277],
      [-71.9662896, -13.5212614], [-71.9664506, -13.5212105], [-71.9667573, -13.5211359],
      [-71.9678611, -13.5207571], [-71.9684081, -13.5206085], [-71.9718855, -13.5200567],
      [-71.9737255, -13.5197959], [-71.9737255, -13.519822],
    ]]
  }
}

// Estructura de Rutas basada en Sprint 3 (wanchaq.pdf)
const routesData = [
  {
    zoneName: "ZONA 01",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:10", endTime: "12:00" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:10", endTime: "12:00" }
    ],
    routeDetails: [
      {
        name: "ZONA 01 - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "Av. Túpac Amaru", "Espinar", "Jr. Canas", "Jr. Calca", "Local Alatrista",
          "Av. Huayruropata", "Av. Los Incas", "Clínica Mac Salud", "San José", "ICPNA", "Clínica Camila",
          "Av. Pedro Vilca Apaza"
        ]
      },
      {
        name: "ZONA 01 - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Av. Tullumayo", "Arcupunco", "Av. Cultura", "Av. Velasco Astete"
        ]
      }
    ]
  },
  {
    zoneName: "ZONA 02",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:20", endTime: "12:00" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:20", endTime: "12:00" }
    ],
    routeDetails: [
      {
        name: "ZONA 02 - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "Av. Huamantiana", "Jr. José Carlos Mariátegui", "Jr. Ricardo Palma", "Av. Gordón Magne", 
          "Urb. Marcavalle", "Urb. Cervezeros"
        ]
      },
      {
        name: "ZONA 02 - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Urb. Kennedy A", "San Judas Chico", "Urb. La Florida"
        ]
      }
    ]
  },
  {
    zoneName: "ZONA 03",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:20", endTime: "12:00" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:20", endTime: "12:00" }
    ],
    routeDetails: [
      {
        name: "ZONA 03 - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "Av. 28 de Julio", "Av. Pachacutec", "Av. Manco Cápac", "Av. Tacna", "Av. Huayna Cápac",
          "Av. Infancia", "Av. La Paz", "Av. Primavera", "Alameda Pachacutec"
        ]
      },
      {
        name: "ZONA 03 - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Molino 1", "Av. 28 de Julio", "Jr. Unión", "Jr. Qoricancha", "Av. Costanera", "Urb. Reyna de Belén"
        ]
      }
    ]
  },
  {
    zoneName: "ZONA 04",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:20", endTime: "12:00" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:10", endTime: "12:00" }
    ],
    routeDetails: [
      {
        name: "ZONA 04 - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "República de Bolivia", "República de Uruguay", "Av. América", "Jr. Retiro", "Av. 24 de Junio",
          "Urb. Fideranda", "Parque Inti Qawarina", "Urb. Cuatro Torres", "Urb. Santa Teresa", 
          "Urb. Los Sauces", "Urb. Santa Úrsula"
        ]
      },
      {
        name: "ZONA 04 - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Urb. Sauces", "Urb. Santa Úrsula", "Urb. Santa Teresa", "Av. Rep. de Uruguay", "Av. Las Américas"
        ]
      }
    ]
  },
  {
    zoneName: "ZONA 05",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:20", endTime: "12:00" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:20", endTime: "12:00" }
    ],
    routeDetails: [
      {
        name: "ZONA 05 - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "Parque Quillabamba", "Jr. Anta", "Calle Mariscal Gamarra", "Ramón Castilla", "Jr. Libertad",
          "Urb. San Borja Alta", "Urb. San Borja Baja", "Urb. Mateo Pumacahua", "Av. Túpac Amaru"
        ]
      },
      {
        name: "ZONA 05 - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Av. La Cultura", "Av. M. Gordón Magne", "Urb. Marcavalle", "Urb. La Colina", "Urb. Entel Perú",
          "Urb. Santa Beatriz", "Urb. Morales Bermúdez", "Av. Huamantiana", "Jr. Espinar", "Jr. Canas",
          "Parque San Sebastián"
        ]
      }
    ]
  },
  {
    zoneName: "REPECHAJE",
    schedules: [
      { days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES], shift: "MANANA", startTime: "04:20", endTime: "08:50" },
      { days: [Day.MARTES, Day.JUEVES, Day.SABADO], shift: "MANANA", startTime: "04:10", endTime: "10:20" }
    ],
    routeDetails: [
      {
        name: "REPECHAJE - Lun/Mié/Vie",
        daysFilter: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        waypoints: [
          "Av. 28 de Julio", "Mercado Ttio", "Av. La Libertad", "Av. Qosqo", "Av. Perú", 
          "Av. Jorge Chávez", "Jr. Unión", "Av. Costanera", "Av. Daniel Paiva"
        ]
      },
      {
        name: "REPECHAJE - Mar/Jue/Sáb",
        daysFilter: [Day.MARTES, Day.JUEVES, Day.SABADO],
        waypoints: [
          "Óvalo Pachacutec", "Av. Infancia", "Av. La Paz", "Av. Confraternidad", "Urb. Fideranda",
          "Av. Pachacutec", "Av. Manco Cápac", "Av. Huáscar", "Av. Garcilaso", "Av. Huayna Cápac",
          "Plaza Túpac Amaru"
        ]
      }
    ]
  }
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const query = encodeURIComponent(`${address}, Wanchaq, Cusco, Peru`)
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`, {
      headers: { 'User-Agent': 'SIRSS-GAU/1.0 Seed Script' }
    })
    const data = await response.json()
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      }
    }
  } catch (err) {
    console.error(`Geocoding failed for ${address}`, err)
  }
  return null
}

async function main() {
  console.log('=== Iniciando carga de Zonas y Rutas (Sprint 3) ===')

  // We are not deleting everything to preserve users and other features.
  // We ONLY delete Route, Waypoint, Schedule, Zone to rebuild them perfectly.
  // We decouple Incidents and Alerts from Zones to avoid Foreign Key errors
  await prisma.incident.updateMany({ data: { zoneId: null } })
  await prisma.alert.updateMany({ data: { zoneId: null } })

  await prisma.waypoint.deleteMany()
  await prisma.assignedRoute.deleteMany()
  await prisma.route.deleteMany()
  await prisma.schedule.deleteMany()
  await prisma.zone.deleteMany()

  for (const zoneData of routesData) {
    console.log(`\nProcesando ${zoneData.zoneName}...`)
    
    // Create Zone with Wanchaq Polygon
    const zone = await prisma.zone.create({
      data: {
        name: zoneData.zoneName,
        geometry: WANCHAQ_POLYGON
      }
    })
    console.log(`Zona creada: ${zone.name}`)

    // Create Schedules for the zone
    for (const sched of zoneData.schedules) {
      for (const day of sched.days) {
        await prisma.schedule.create({
          data: {
            zoneId: zone.id,
            day: day,
            shift: sched.shift,
            startTime: sched.startTime,
            endTime: sched.endTime
          }
        })
        console.log(`  Horario creado: ${day} ${sched.shift} - ${sched.startTime}`)
      }
    }

    // Create Routes and Waypoints
    for (const routeDetail of zoneData.routeDetails) {
      const route = await prisma.route.create({
        data: {
          name: routeDetail.name,
          zoneId: zone.id,
          description: `Recorrido automatizado de ${zone.name}`,
          isActive: true
        }
      })
      console.log(`  Ruta creada: ${route.name}`)

      for (let i = 0; i < routeDetail.waypoints.length; i++) {
        const address = routeDetail.waypoints[i]
        await sleep(1000) // 1 second delay to respect Nominatim API limits
        const coords = await geocodeAddress(address)

        if (coords) {
          await prisma.waypoint.create({
            data: {
              routeId: route.id,
              order: i + 1,
              lat: coords.lat,
              lng: coords.lng,
              address: address
            }
          })
          console.log(`    Waypoint ✓: ${address} (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`)
        } else {
          // If nominatim fails, add a random fallback point around MAP_CENTER to ensure the map renders
          const fallbackLat = -13.5250 + (Math.random() * 0.02 - 0.01)
          const fallbackLng = -71.9700 + (Math.random() * 0.02 - 0.01)
          await prisma.waypoint.create({
            data: {
              routeId: route.id,
              order: i + 1,
              lat: fallbackLat,
              lng: fallbackLng,
              address: `${address} (Aprox)`
            }
          })
          console.log(`    Waypoint ~ (Aprox): ${address}`)
        }
      }
    }
  }

  console.log('\n=== Seed de Rutas completado exitosamente ===')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })