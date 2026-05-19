import { WasteType } from '../../app/generated/prisma'
import { prisma } from '../../lib/prisma'

/**
 * Seed de zonas y horarios de recolección para el Cusco.
 * Datos basados en sectores reales del casco urbano.
 * Ejecutar con: npx tsx prisma/seeds/schedules.seed.ts
 */
async function main() {
  console.log('🌱 Sembrando zonas y horarios...')

  // ── 1. Limpiar datos previos (orden inverso de FK) ──────────────
  await prisma.schedule.deleteMany()
  await prisma.zone.deleteMany()
  console.log('🗑️  Datos anteriores eliminados.')

  // ── 2. Crear zonas ──────────────────────────────────────────────
  const zoneCentro = await prisma.zone.create({
    data: {
      name: 'Sector Centro',
      description: 'Casco histórico de la ciudad, incluye Plaza de Armas y alrededores.',
      color: '#86efac',
    },
  })

  const zoneSur = await prisma.zone.create({
    data: {
      name: 'Sector Sur',
      description: 'Zona sur del Cusco: Wanchaq, Ttío y avenidas principales.',
      color: '#7dd3fc',
    },
  })

  const zoneNorte = await prisma.zone.create({
    data: {
      name: 'Sector Norte',
      description: 'Zona norte: San Sebastián, Clorinda Matto de Turner y alrededores.',
      color: '#fde68a',
    },
  })

  const zoneEste = await prisma.zone.create({
    data: {
      name: 'Sector Este',
      description: 'Zona este: San Jerónimo, Huancaro y comunidades periféricas.',
      color: '#fca5a5',
    },
  })

  console.log('✅ 4 zonas creadas.')

  // ── 3. Crear horarios ───────────────────────────────────────────
  const schedules = [
    // Sector Centro — Orgánicos (Lun, Mié, Vie)
    {
      zoneId: zoneCentro.id,
      streetName: 'Av. El Sol',
      startTime: '06:00',
      endTime: '08:00',
      daysOfWeek: ['LUN', 'MIE', 'VIE'],
      wasteType: WasteType.ORGANIC,
    },
    {
      zoneId: zoneCentro.id,
      streetName: 'Plaza de Armas',
      startTime: '06:30',
      endTime: '08:30',
      daysOfWeek: ['LUN', 'MIE', 'VIE'],
      wasteType: WasteType.ORGANIC,
    },
    // Sector Centro — Inorgánicos (Mar, Jue, Sáb)
    {
      zoneId: zoneCentro.id,
      streetName: 'Calle Loreto',
      startTime: '07:00',
      endTime: '09:00',
      daysOfWeek: ['MAR', 'JUE', 'SAB'],
      wasteType: WasteType.INORGANIC,
    },

    // Sector Sur — Orgánicos (Mar, Jue, Sáb)
    {
      zoneId: zoneSur.id,
      streetName: 'Av. Cultura',
      startTime: '08:00',
      endTime: '10:00',
      daysOfWeek: ['MAR', 'JUE', 'SAB'],
      wasteType: WasteType.ORGANIC,
    },
    {
      zoneId: zoneSur.id,
      streetName: 'Av. Grau',
      startTime: '08:30',
      endTime: '10:30',
      daysOfWeek: ['MAR', 'JUE', 'SAB'],
      wasteType: WasteType.ORGANIC,
    },
    // Sector Sur — Papel y Cartón (Lun, Vie)
    {
      zoneId: zoneSur.id,
      streetName: 'Jr. Pumacahua',
      startTime: '09:00',
      endTime: '11:00',
      daysOfWeek: ['LUN', 'VIE'],
      wasteType: WasteType.PAPER,
    },

    // Sector Norte — Orgánicos (Lun, Mié, Vie)
    {
      zoneId: zoneNorte.id,
      streetName: 'Av. Ejército',
      startTime: '10:00',
      endTime: '12:00',
      daysOfWeek: ['LUN', 'MIE', 'VIE'],
      wasteType: WasteType.ORGANIC,
    },
    {
      zoneId: zoneNorte.id,
      streetName: 'Calle Sacsayhuamán',
      startTime: '10:30',
      endTime: '12:30',
      daysOfWeek: ['LUN', 'MIE', 'VIE'],
      wasteType: WasteType.ORGANIC,
    },
    // Sector Norte — Inorgánicos (Mar, Jue)
    {
      zoneId: zoneNorte.id,
      streetName: 'Av. Collasuyo',
      startTime: '11:00',
      endTime: '13:00',
      daysOfWeek: ['MAR', 'JUE'],
      wasteType: WasteType.INORGANIC,
    },

    // Sector Este — Orgánicos (Mar, Jue, Sáb)
    {
      zoneId: zoneEste.id,
      streetName: 'Av. Huancaro',
      startTime: '14:00',
      endTime: '16:00',
      daysOfWeek: ['MAR', 'JUE', 'SAB'],
      wasteType: WasteType.ORGANIC,
    },
    {
      zoneId: zoneEste.id,
      streetName: 'Jr. Los Incas',
      startTime: '14:30',
      endTime: '16:30',
      daysOfWeek: ['MAR', 'JUE', 'SAB'],
      wasteType: WasteType.ORGANIC,
    },
    // Sector Este — Residuos Peligrosos (Sáb, 1 vez por semana)
    {
      zoneId: zoneEste.id,
      streetName: 'Av. Huancaro',
      startTime: '09:00',
      endTime: '11:00',
      daysOfWeek: ['SAB'],
      wasteType: WasteType.HAZARDOUS,
    },
  ]

  await prisma.schedule.createMany({ data: schedules })
  console.log(`✅ ${schedules.length} horarios creados.`)
  console.log('\n🎉 Seed completado exitosamente.')
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
