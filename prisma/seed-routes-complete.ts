import 'dotenv/config'
import { prisma } from '@/lib/prisma'
import { Day } from '@/app/generated/prisma/client'

const SHIFT_MANANA = 'MANANA'
const SHIFT_TARDE = 'TARDE'
const SHIFT_FURGON = 'FURGON'

const ZONES_DATA = [
  {
    name: 'ZONA 01',
    routes: [
      {
        name: 'ZONA 01 - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:10',
        waypoints: [
          { address: 'AV TUPAC AMARU con ESPINAR', hour: '04:10' },
          { address: 'JR CANAS con JR CALCA', hour: '04:10' },
          { address: 'LOCAL ALATRISTA', hour: '04:10' },
          { address: 'AV HUAYRUROPATA con AV LOS INCAS', hour: '04:10' },
          { address: 'CLINICA MAC SALUD', hour: '04:10' },
          { address: 'SAN JOSE', hour: '04:10' },
          { address: 'ICPNA RESIDENCIAL', hour: '04:10' },
          { address: 'CLINICA CAMILA', hour: '04:10' },
          { address: 'CAMPANEO', hour: '04:10' },
          { address: 'Av. PEDRO VILCA APAZA', hour: '06:00' },
          { address: 'C.H PACHACUTEQ', hour: '06:20' },
          { address: 'PLAZA TUPAC AMARU', hour: '06:40' },
          { address: 'AV. TOMASA TTITO CONDEMAYTA', hour: '07:10' },
          { address: 'AV. DIAGONAL ANGAMOS', hour: '07:40' },
          { address: 'AV. MICAELA BASTIDAS', hour: '08:10' },
          { address: 'AV. LA CULTURA', hour: '08:40' },
          { address: 'CONDOMINIO INGENIEROS', hour: '09:30' },
          { address: 'CEVICHERIA DE HUAYROROPATA', hour: '09:50' },
          { address: 'REPECHAJE AV. HUAYRUROPATA', hour: '10:00' },
        ],
      },
      {
        name: 'ZONA 01 - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:10',
        waypoints: [
          { address: 'RECOJO DE RRSS DE VIA PUBLICA', hour: '04:10' },
          { address: 'AV. TULLUMAYO', hour: '04:10' },
          { address: 'ARCUPUNCO con AV. CULTURA', hour: '04:10' },
          { address: 'CAMPANEO', hour: '04:10' },
          { address: 'AV. VELASCO ASTETE', hour: '06:00' },
          { address: 'URB. CAPAC YUPANQUI', hour: '06:30' },
          { address: 'CCHH. HILARIO MENDIVIL', hour: '06:40' },
          { address: 'URB. KENNEDY B', hour: '07:10' },
          { address: 'URB. SAN JUDAS CHICO', hour: '07:40' },
          { address: 'URB. VELASCO ASTETE', hour: '08:00' },
          { address: 'URB LOS ALAMOS', hour: '08:40' },
          { address: 'URB. SR DE LOS MILAGROS - CAMPANEO', hour: '09:10' },
          { address: 'AA HH. SOL NACIENTE - CAMPANEO', hour: '09:30' },
        ],
      },
    ],
  },
  {
    name: 'ZONA 02',
    routes: [
      {
        name: 'ZONA 02 - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS EN SUS RESPECTIVAS ZONAS, AV HUAMANTIANA', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'AV. PROLONGACION LOS INCAS', hour: '06:00' },
          { address: 'JR. JOSE CARLOS MARIATEGI', hour: '06:20' },
          { address: 'JR RICARDO PALMA (parte baja), PASAJE JOSE DE LA AYA', hour: '06:30' },
          { address: 'AV. GORDON MAGNE', hour: '06:50' },
          { address: 'PASAJE LOS CEDROS, CALLE ROVERTO ACOSTA', hour: '07:10' },
          { address: 'AV. CULTURA', hour: '07:20' },
          { address: 'URB. MARCAVALLE', hour: '07:40' },
          { address: 'URB. CERVEZEROS', hour: '08:00' },
          { address: 'AV. GASTON ZAPATA', hour: '08:20' },
          { address: 'RICARDO PALMA', hour: '08:30' },
          { address: 'PARQUE ESPAÑA', hour: '08:50' },
          { address: 'AV. CULTURA (CAJA CUSCO HASTA LA CANASTA)', hour: '09:00' },
          { address: 'JR. SANTOS CHOCANO, JR. CIRO ALEGRIA', hour: '09:20' },
          { address: 'JR. J. MARIA ARGUEDAS, JR. CESAR VALLEJO', hour: '09:50' },
          { address: 'COLEGIO SANTA ANA (LOS MIERCOLES)', hour: '10:00' },
          { address: 'TALLER MECANICA CULTURA GRIFO', hour: '10:10' },
          { address: 'CAJA CUSCO ETAPOY (URB. SANTA BEATRIZ)', hour: '10:30' },
        ],
      },
      {
        name: 'ZONA 02 - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS DE LA VIA PUBLICA', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'URB. KENNEDY A', hour: '06:00' },
          { address: 'SAN JUDAS CHICO', hour: '07:00' },
          { address: 'URB. LA FLORIDA LAS GARDENIAS', hour: '07:40' },
          { address: 'URB. LA FLORIDA LOS CIPRECES', hour: '08:00' },
          { address: 'JR. LOS KACTUS, JR. LAS CACTUS', hour: '08:30' },
          { address: 'JR. LAS BEGONIAS, JR. CLAVELES', hour: '08:50' },
          { address: 'AV. PERU', hour: '09:10' },
          { address: 'AV. QOSQO', hour: '09:20' },
          { address: 'JR. LIBERTAD (CHICHARRONERIA VICHAYITO), JR. 18 DE MAYO', hour: '09:30' },
          { address: 'AV. 28 DE JULIO (SUBIDA)', hour: '09:50' },
        ],
      },
    ],
  },
  {
    name: 'ZONA 03',
    routes: [
      {
        name: 'ZONA 03 - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS DE VIA PUBLICA', hour: '04:20' },
          { address: 'AV. 28 DE JULIO (SUBIDA), AV. PACHACUTEC, AV MANCO CAPAC', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'AV. TACNA (PARTE ALTA)', hour: '06:00' },
          { address: 'AV. HUAYNA CAPAC (PARTE ALTA)', hour: '06:20' },
          { address: 'AV. HUASCAR (PARTE BAJA)', hour: '06:30' },
          { address: 'AV. INFANCIA', hour: '07:40' },
          { address: 'AV. LA PAZ', hour: '07:50' },
          { address: 'AV. PRIMAVERA', hour: '08:00' },
          { address: 'AV. CONFRATERNIDAD, CCHH. ALAMOS, CCHH. LA ALBORADA', hour: '08:20' },
          { address: 'LINIA FERRIA, AV. ALAMEDA PACHACUTEC', hour: '08:30' },
          { address: 'CENTRO ARTESANAL, AV. TULLUMAYO', hour: '08:50' },
          { address: 'CCHH AMAUTA', hour: '09:00' },
          { address: 'CALLE ARCOPUNCO', hour: '09:10' },
          { address: 'AV. LA CULTURA, DIAGONAL RAMON ZAVALETA', hour: '09:20' },
          { address: 'AV. TACNA (PARTE BAJA)', hour: '09:30' },
          { address: 'AV. HUAYNA CCAPAC (PARTE BAJA)', hour: '09:40' },
          { address: 'AV. MANCO INCA', hour: '09:50' },
          { address: 'AV. GARCILASO', hour: '10:00' },
          { address: 'AV. HUASCAR', hour: '10:20' },
          { address: 'CONDOMINIO HUASCAR', hour: '10:30' },
        ],
      },
      {
        name: 'ZONA 03 - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS MOLINO 1 Y 2', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'AV. 28 DE JULIO BAJADA (3ER PARADERO)', hour: '06:00' },
          { address: 'JR. UNION', hour: '06:50' },
          { address: 'JR. QORICANCHA', hour: '07:00' },
          { address: 'AV 28 DE JULIO PARTE BAJA', hour: '07:10' },
          { address: 'AV. JORGE CHAVEZ', hour: '07:20' },
          { address: 'AV. COSTANERA', hour: '07:30' },
          { address: 'URB. REYNA DE BELEN', hour: '08:30' },
          { address: 'APV. DANIEL PAIVA', hour: '08:50' },
          { address: 'APV. SIMON HERRERA', hour: '09:00' },
          { address: 'APV. JOSE OLAYA', hour: '09:20' },
          { address: 'APV. VALLECITO', hour: '09:50' },
        ],
      },
    ],
  },
  {
    name: 'ZONA 04',
    routes: [
      {
        name: 'ZONA 04 - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS DE VIA PUBLICA', hour: '04:20' },
          { address: 'REPUBLICA DE BOLIVIA, REPUBLICA DE URUGUAY, AV. AMERICA', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'JR. RETIRO', hour: '06:00' },
          { address: 'AV. 24 DE JUNIO', hour: '06:10' },
          { address: 'URB. FIDERANDA', hour: '06:20' },
          { address: 'PARQUE INTI QAWARINA', hour: '06:30' },
          { address: 'URB. CUATRO TORRES', hour: '06:45' },
          { address: 'URB. SANTA TERESA PARTE ALTA', hour: '07:10' },
          { address: 'URB. LOS SAUCES (PROLOG. TUPAC AMARU)', hour: '07:30' },
          { address: 'URB. SANTA URSULA', hour: '08:00' },
          { address: 'PRONAA', hour: '08:30' },
          { address: 'URB. JOSE C. MARIATEGUI', hour: '09:50' },
          { address: 'AV. REPUBLICA DE PERU', hour: '09:20' },
          { address: 'URB. VILLA PERIODISTA', hour: '09:40' },
        ],
      },
      {
        name: 'ZONA 04 - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:10',
        waypoints: [
          { address: 'RECOJO DE RRSS VIA PUBLICA', hour: '04:10' },
          { address: 'URB. SAUCES, URB. SANTA URSULA', hour: '04:10' },
          { address: 'CAMPANEO', hour: '04:10' },
          { address: 'URB. SANTA TERESA PARTE BAJA', hour: '06:00' },
          { address: 'AV. REP DE URUGUAY', hour: '06:20' },
          { address: 'REPUBLICA DE ECUADOR', hour: '06:40' },
          { address: 'AV. LAS AMERICAS', hour: '07:30' },
          { address: 'AV. REP. DE BOLIVIA', hour: '08:00' },
          { address: 'AV. REP. DE PARAGUAY', hour: '08:50' },
          { address: 'AV. REP. DE VENEZUELA', hour: '09:10' },
          { address: 'AV. REP. DE ARGENTINA', hour: '09:30' },
          { address: 'AV.REP. CHILE', hour: '09:40' },
          { address: 'AV. REP. DE COLOMBIA', hour: '09:45' },
          { address: 'VIA EXPRESA, SAN FERNANDO', hour: '09:50' },
          { address: 'EMPRESA COLA REAL', hour: '10:00' },
          { address: 'EMPRESA LECHE GLORIA', hour: '10:20' },
          { address: 'EMPRESA HELADOS ARTICA', hour: '10:40' },
        ],
      },
    ],
  },
  {
    name: 'ZONA 05',
    routes: [
      {
        name: 'ZONA 05 - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS DE VIA PUBLICA', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'PARQUE QUILLABAMBA', hour: '06:00' },
          { address: 'JR. ANTA', hour: '06:30' },
          { address: 'CALLE MARISCAL GAMARRA', hour: '06:40' },
          { address: 'RAMON CASTILLA', hour: '06:50' },
          { address: 'JR. LIBERTAD, JR. JUSTICIA', hour: '07:00' },
          { address: 'URB. SAN BORJA ALTA (JR IQUITOS, JR ANCASH)', hour: '07:20' },
          { address: 'URB. SAN BORJA BAJA', hour: '08:00' },
          { address: 'URB. MATEO PUMACAHUA', hour: '08:20' },
          { address: 'AV. TUPAC AMARU', hour: '08:30' },
          { address: 'JR. COYA', hour: '08:50' },
          { address: 'JR. SICUANI', hour: '09:00' },
          { address: 'JR. PARURO, LAMAY, URUBAMBA', hour: '09:10' },
          { address: 'JR. ACOMAYO', hour: '09:30' },
          { address: 'PARQUE QUISPICANCHIS', hour: '10:00' },
        ],
      },
      {
        name: 'ZONA 05 - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'RECOJO DE RRSS DE VIA PUBLICA, AV. LA CULTURA (P. BAJA), AV. M. GORDON MAGNE, URB. MARCAVALLE', hour: '04:20' },
          { address: 'CAMPANEO', hour: '04:20' },
          { address: 'URB. LA COLINA', hour: '06:00' },
          { address: 'URB. ENTEL PERU', hour: '06:20' },
          { address: 'URB. SANTA BEATRIZ', hour: '06:40' },
          { address: 'URB. MORALES BERMUDEZ', hour: '07:00' },
          { address: 'AV. HUAMANTIANA', hour: '07:10' },
          { address: 'AV. TUPAC AMARU', hour: '07:20' },
          { address: 'JR. ESPINAR', hour: '08:10' },
          { address: 'JR. CANAS', hour: '08:30' },
          { address: 'PARQUE SAN SEBASTIAN', hour: '08:50' },
          { address: 'JR. LIBERTAD', hour: '09:00' },
          { address: 'AV. JUSTICIA', hour: '09:30' },
          { address: 'JR. CALCA', hour: '10:00' },
        ],
      },
    ],
  },
  {
    name: 'REPECHAJE',
    routes: [
      {
        name: 'REPECHAJE - Lun/Mié/Vie',
        days: [Day.LUNES, Day.MIERCOLES, Day.VIERNES],
        shift: SHIFT_MANANA,
        startTime: '04:20',
        waypoints: [
          { address: 'AV. 28 DE JULIO (BAJADA Y SUBIDA)', hour: '04:20' },
          { address: 'MERCADO TTIO Y TTIO NORTE', hour: '05:00' },
          { address: 'AV. LA LIBERTAD', hour: '05:30' },
          { address: 'AV. QOSQO', hour: '05:45' },
          { address: 'AV. PERU', hour: '06:00' },
          { address: 'AV. JORGE CHAVEZ', hour: '06:30' },
          { address: 'JR. UNION', hour: '06:50' },
          { address: 'AV. COSTANERA', hour: '07:00' },
          { address: 'AV. DANIEL PAIVA - URB. SIMON HERRERA', hour: '07:30' },
          { address: 'AV. VELASCO ASTETE - CCHH. HILARIO MENDIVIL', hour: '08:00' },
          { address: 'CONTORNO CERCO PERIMETRICO DE AEROPUERTO', hour: '08:20' },
          { address: 'URB. SOL NACIENTE', hour: '08:40' },
          { address: 'REPECHAJE', hour: '08:50' },
        ],
      },
      {
        name: 'REPECHAJE - Mar/Jue/Sáb',
        days: [Day.MARTES, Day.JUEVES, Day.SABADO],
        shift: SHIFT_MANANA,
        startTime: '04:10',
        waypoints: [
          { address: 'OVALO PACHACUTEQ', hour: '04:10' },
          { address: 'AV. INFANCIA - AV. LA PAZ', hour: '04:20' },
          { address: 'AV. CONFRATERNIDAD Y PRIMAVERA', hour: '04:50' },
          { address: 'CALLEJON RETIRO', hour: '05:00' },
          { address: 'URB. FIDERANDA, URB. CUATRO TORRES', hour: '05:20' },
          { address: 'AV. PACHACUTEQ', hour: '05:40' },
          { address: 'AV. MANCO CCAPAC - AV. TULLUMAYO', hour: '05:50' },
          { address: 'AV. HUASCAR Y MERCADO DE WANCHAQ', hour: '06:30' },
          { address: 'AV. GARCILASO', hour: '06:40' },
          { address: 'AV. HUAYNA CAPAC - AV TACNA', hour: '07:00' },
          { address: 'DIAGONAL RAMON ZAVALETA', hour: '07:30' },
          { address: 'PLAZA TUPAC AMARU', hour: '07:40' },
          { address: 'CCHH. PACHACUTEQ', hour: '07:50' },
          { address: 'AV. LA CULTURA (PARTE ALTA HASTA D. ANGAMOS)', hour: '08:00' },
          { address: 'AV. LOS INCAS', hour: '08:10' },
          { address: 'AV. MICAELA BASTIDAS', hour: '08:20' },
          { address: 'AV. TOMASA TTITO CONDEMAYTA', hour: '08:30' },
          { address: 'AV. HUAYRUROPATA', hour: '08:50' },
          { address: 'LOCAL DE LIMPIEZA PUBLICA (ALATRISTA)', hour: '09:00' },
          { address: 'JR. IQUITOS, ANCASH', hour: '09:10' },
          { address: 'URB. SAN BORJA BAJA - AV. JR. ANTA', hour: '09:30' },
          { address: 'RESERBORIO LA FLORIDA, PARQ. QUILLABAMBA', hour: '09:50' },
          { address: 'PARQUE SICUANI, COYA, PARURO Y ACOMAYO', hour: '10:00' },
          { address: 'AV. TUPAC AMARU (PARTE ALTA)', hour: '10:10' },
          { address: 'URB. MATEO PUMACAHUA', hour: '10:20' },
        ],
      },
    ],
  },
]

async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const query = `${address}, Wanchaq, Cusco, Peru`
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`

    const response = await fetch(url, {
      headers: { 'User-Agent': 'SIRSS-GAU/1.0' },
    })

    const data = await response.json()

    if (data && data[0]) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
      }
    }
  } catch (error) {
    console.error(`Geocoding failed for: ${address}`, error)
  }
  return null
}

export async function seedRoutesWithGeocoding() {
  console.log('Iniciando seed de rutas con geocodificacion...\n')

  for (const zoneData of ZONES_DATA) {
    console.log(`\n=== Procesando ${zoneData.name} ===`)

    let zone = await prisma.zone.findUnique({ where: { name: zoneData.name } })
    if (!zone) {
      zone = await prisma.zone.create({
        data: {
          name: zoneData.name,
          geometry: { type: 'Polygon', coordinates: [] },
        },
      })
      console.log(`Zona creada: ${zone.name}`)
    } else {
      console.log(`Zona existente: ${zone.name}`)
    }

    for (const routeData of zoneData.routes) {
      console.log(`  Ruta: ${routeData.name}`)

      let route = await prisma.route.findFirst({
        where: { name: routeData.name, zoneId: zone.id },
      })

      if (!route) {
        route = await prisma.route.create({
          data: {
            name: routeData.name,
            zoneId: zone.id,
            description: `Ruta ${routeData.shift} - ${routeData.days.join(', ')}`,
            isActive: true,
          },
        })
        console.log(`    Ruta creada: ${route.name}`)
      } else {
        console.log(`    Ruta existente: ${route.name}`)
      }

      for (const day of routeData.days) {
        let schedule = await prisma.schedule.findFirst({
          where: {
            zoneId: zone.id,
            day: day,
            shift: routeData.shift,
          },
        })

        if (!schedule) {
          schedule = await prisma.schedule.create({
            data: {
              zoneId: zone.id,
              day: day,
              shift: routeData.shift,
              startTime: routeData.startTime,
              endTime: '11:00',
            },
          })
          console.log(`    Horario creado: ${day} ${routeData.shift} - ${routeData.startTime}`)
        }
      }

      let order = 1
      for (const wp of routeData.waypoints) {
        const coords = await geocodeAddress(wp.address)
        const wait = () => new Promise(r => setTimeout(r, 1000))
        await wait()

        const existingWp = await prisma.waypoint.findFirst({
          where: { routeId: route.id, address: wp.address },
        })

        if (!existingWp) {
          await prisma.waypoint.create({
            data: {
              routeId: route.id,
              order: order++,
              lat: coords?.lat ?? -13.53 + (Math.random() - 0.5) * 0.01,
              lng: coords?.lng ?? -71.97 + (Math.random() - 0.5) * 0.01,
              address: wp.address,
            },
          })
          const status = coords ? '✓' : '~ (random)'
          console.log(`    Waypoint ${status}: ${wp.address} ${coords ? `(${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})` : ''}`)
        }
      }
    }
  }

  console.log('\n=== Seed completado ===')
}

seedRoutesWithGeocoding()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
