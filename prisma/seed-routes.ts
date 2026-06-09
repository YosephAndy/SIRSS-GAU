import 'dotenv/config'
import { prisma } from '@/lib/prisma'
import { Day } from '@/app/generated/prisma/client'

const zones = [
  { name: 'ZONA 01', lat: -13.5250, lng: -71.9750 },
  { name: 'ZONA 02', lat: -13.5300, lng: -71.9800 },
  { name: 'ZONA 03', lat: -13.5200, lng: -71.9700 },
  { name: 'ZONA 04', lat: -13.5350, lng: -71.9650 },
  { name: 'ZONA 05', lat: -13.5180, lng: -71.9600 },
  { name: 'ZONA 06 - REPECHAJE', lat: -13.5220, lng: -71.9720 },
]

interface WaypointData {
  address: string
  lat: number
  lng: number
}

interface RouteData {
  name: string
  zoneName: string
  dayPattern: 'LMV' | 'MJS'
  shift: 'MANANA' | 'TARDE' | 'FURGON'
  startTime: string
  endTime: string
  waypoints: WaypointData[]
}

const routes: RouteData[] = [
  // ZONA 01 - MANANA - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 01 - TURNO MAÑANA - L/M/V',
    zoneName: 'ZONA 01',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:10',
    endTime: '10:00',
    waypoints: [
      { address: 'AV TUPAC AMARU, ESPINAR JR. CANAS JR.CALCA LOCAL ALATRISTA', lat: -13.5240, lng: -71.9780 },
      { address: 'AV HUAYRUROPATA, AV. LOS INCAS Y CLINICA MAC SALUD', lat: -13.5276, lng: -71.9667 },
      { address: 'SAN JOSE, ICPNA RESIDENCIAL, CLINICA CAMILA', lat: -13.5260, lng: -71.9700 },
      { address: 'AV. PEDRO VILCA APAZA', lat: -13.5270, lng: -71.9680 },
      { address: 'C.H PACHACUTEQ', lat: -13.5280, lng: -71.9670 },
      { address: 'PLAZA TUPAC AMARU', lat: -13.5285, lng: -71.9665 },
      { address: 'AV. TOMASA TTITO CONDEMAYTA', lat: -13.5290, lng: -71.9650 },
      { address: 'AV. DIAGONAL ANGAMOS', lat: -13.5300, lng: -71.9640 },
      { address: 'AV. MICAELA BASTIDAS', lat: -13.5305, lng: -71.9630 },
      { address: 'AV. LA CULTURA', lat: -13.5310, lng: -71.9620 },
      { address: 'CONDOMINIO INGENIEROS', lat: -13.5315, lng: -71.9610 },
      { address: 'CEVICHERIA DE HUAYRUROPATA', lat: -13.5278, lng: -71.9665 },
      { address: 'REPECHAJE AV. HUAYRUROPATA', lat: -13.5275, lng: -71.9668 },
    ],
  },
  // ZONA 01 - MANANA - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 01 - TURNO MAÑANA - M/J/S',
    zoneName: 'ZONA 01',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:10',
    endTime: '09:30',
    waypoints: [
      { address: 'AV. TULLUMAYO, ARCUPUNCO AV. CULTURA', lat: -13.5250, lng: -71.9740 },
      { address: 'AV. VELASCO ASTETE', lat: -13.5260, lng: -71.9720 },
      { address: 'URB. CAPAC YUPANQUI', lat: -13.5270, lng: -71.9710 },
      { address: 'CCHH. HILARIO MENDIVIL', lat: -13.5280, lng: -71.9700 },
      { address: 'URB. KENNEDY B', lat: -13.5290, lng: -71.9690 },
      { address: 'URB. SAN JUDAS CHICO', lat: -13.5295, lng: -71.9680 },
      { address: 'URB. VELASCO ASTETE', lat: -13.5265, lng: -71.9725 },
      { address: 'URB LOS ALAMOS', lat: -13.5300, lng: -71.9670 },
      { address: 'URB. SR DE LOS MILAGROS', lat: -13.5305, lng: -71.9660 },
      { address: 'AA HH. SOL NACIENTE', lat: -13.5310, lng: -71.9650 },
    ],
  },
  // ZONA 02 - MANANA - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 02 - TURNO MAÑANA - L/M/V',
    zoneName: 'ZONA 02',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '10:30',
    waypoints: [
      { address: 'RECOJO DE RRSS EN SUS RESPECTIVAS ZONAS, AV HUAMANTIANA', lat: -13.5320, lng: -71.9820 },
      { address: 'AV. PROLONGACION LOS INCAS', lat: -13.5310, lng: -71.9790 },
      { address: 'JR.JOSE CARLOS MARIATIGUE', lat: -13.5315, lng: -71.9785 },
      { address: 'JR RICARDO PALMA (parte baja) PASAJE JOSE DE LA AYA', lat: -13.5320, lng: -71.9780 },
      { address: 'AV. GORDON MAGNE', lat: -13.5325, lng: -71.9775 },
      { address: 'PASAJE LOS CEDROS, CALLE ROVERTO ACOSTA', lat: -13.5330, lng: -71.9770 },
      { address: 'AV. CULTURA', lat: -13.5310, lng: -71.9620 },
      { address: 'URB. MARCAVALLE', lat: -13.5335, lng: -71.9800 },
      { address: 'URB. CERVEZEROS', lat: -13.5340, lng: -71.9795 },
      { address: 'AV. GASTON ZAPATA', lat: -13.5345, lng: -71.9790 },
      { address: 'RICARDO PALMA', lat: -13.5322, lng: -71.9780 },
      { address: 'PARQUE ESPAÑA', lat: -13.5350, lng: -71.9760 },
      { address: 'AV. CULTURA (CAJA CUSCO HASTA LA CANASTA)', lat: -13.5305, lng: -71.9625 },
      { address: 'JR. SANTOS CHOCANO, JR. CIRO ALEGRIA', lat: -13.5355, lng: -71.9750 },
      { address: 'JR. J. MARIA ARGUEDAS, JR. CESAR VALLEJO', lat: -13.5360, lng: -71.9745 },
      { address: 'COLEGIO SANTA ANA (LOS MIERCOLES)', lat: -13.5365, lng: -71.9740 },
      { address: 'TALLER MECANICA CULTURA GRIFO', lat: -13.5300, lng: -71.9630 },
      { address: 'CAJA CUSCO ETAPOY (URB. SANTA BEATRIZ)', lat: -13.5370, lng: -71.9735 },
    ],
  },
  // ZONA 02 - MANANA - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 02 - TURNO MAÑANA - M/J/S',
    zoneName: 'ZONA 02',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '09:50',
    waypoints: [
      { address: 'RECOJO DE RRSS DE LA VIA PUBLICA', lat: -13.5320, lng: -71.9820 },
      { address: 'URB. KENNEDY A', lat: -13.5290, lng: -71.9690 },
      { address: 'SAN JUDAS CHICO', lat: -13.5295, lng: -71.9680 },
      { address: 'URB. LA FLORIDA LAS GARDENIAS', lat: -13.5370, lng: -71.9710 },
      { address: 'URB. LA FLORIDA LOS CIPRECES', lat: -13.5375, lng: -71.9705 },
      { address: 'JR. LOS KACTUS, JR. LAS CACTUS', lat: -13.5380, lng: -71.9700 },
      { address: 'JR. LAS BEGONIAS, JR. CLAVELES', lat: -13.5385, lng: -71.9695 },
      { address: 'AV. PERU', lat: -13.5390, lng: -71.9690 },
      { address: 'AV. QOSQO', lat: -13.5200, lng: -71.9700 },
      { address: 'JR. LIBERTAR (CIVICHERIA VICHAYITO) - JR. 18 DE MAYO', lat: -13.5395, lng: -71.9685 },
      { address: 'AV. 28 DE JULIO (SUBIDA)', lat: -13.5400, lng: -71.9680 },
    ],
  },
  // ZONA 03 - MANANA - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 03 - TURNO MAÑANA - L/M/V',
    zoneName: 'ZONA 03',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '10:30',
    waypoints: [
      { address: 'RECOJO DE RRSS DE VIA PUBLICA', lat: -13.5200, lng: -71.9680 },
      { address: 'AV. 28 DE JULIO (SUBIDA) AV. PACHACUTEC AV MANCO CAPAC', lat: -13.5190, lng: -71.9670 },
      { address: 'AV. TACNA (PARTE ALTA)', lat: -13.5170, lng: -71.9690 },
      { address: 'AV. HUAYNA CAPAC (PARTE ALTA)', lat: -13.5180, lng: -71.9685 },
      { address: 'AV. HUASCAR (PARTE BAJA)', lat: -13.5190, lng: -71.9680 },
      { address: 'AV. INFANCIA', lat: -13.5195, lng: -71.9665 },
      { address: 'AV. LA PAZ', lat: -13.5200, lng: -71.9660 },
      { address: 'AV. PRIMAVERA', lat: -13.5205, lng: -71.9655 },
      { address: 'AV. CONFRATERNIDAD, CCHH. ALAMOS, CCHH. LA ALBORADA', lat: -13.5210, lng: -71.9650 },
      { address: 'LINIA FERRIA AV. ALAMEDA PACHACUTEC', lat: -13.5215, lng: -71.9645 },
      { address: 'CENTRO ARTESANAL, AV. TULLUMAYO', lat: -13.5220, lng: -71.9640 },
      { address: 'CCHH AMAUTA', lat: -13.5225, lng: -71.9635 },
      { address: 'CALLE ARCOPUNCO', lat: -13.5230, lng: -71.9630 },
      { address: 'AV. LA CULTURA, DIAGONAL RAMON ZAVALETA', lat: -13.5235, lng: -71.9625 },
      { address: 'AV. TACNA (PARTE BAJA)', lat: -13.5175, lng: -71.9695 },
      { address: 'AV. HUAYNA CCAPAC (PARTE BAJA)', lat: -13.5185, lng: -71.9690 },
      { address: 'AV. MANCO INCA', lat: -13.5195, lng: -71.9675 },
      { address: 'AV. GARCILASO', lat: -13.5205, lng: -71.9660 },
      { address: 'AV. HUASCAR', lat: -13.5210, lng: -71.9655 },
      { address: 'CONDOMINIO HUASCAR', lat: -13.5215, lng: -71.9650 },
    ],
  },
  // ZONA 03 - MANANA - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 03 - TURNO MAÑANA - M/J/S',
    zoneName: 'ZONA 03',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '09:50',
    waypoints: [
      { address: 'RECOJO DE RRSS MOLINO 1 Y 2', lat: -13.5200, lng: -71.9680 },
      { address: 'AV. 28 DE JULIO BAJADA (3ER PARADERO)', lat: -13.5195, lng: -71.9685 },
      { address: 'JR. UNION', lat: -13.5200, lng: -71.9670 },
      { address: 'JR. QORICANCHA', lat: -13.5205, lng: -71.9665 },
      { address: 'AV 28 DE JULIO PARTE BAJA', lat: -13.5190, lng: -71.9690 },
      { address: 'AV. JORGE CHAVEZ', lat: -13.5185, lng: -71.9700 },
      { address: 'AV. COSTANERA', lat: -13.5180, lng: -71.9710 },
      { address: 'URB. REYNA DE BELEN', lat: -13.5175, lng: -71.9720 },
      { address: 'APV. DANIEL PAIVA', lat: -13.5170, lng: -71.9730 },
      { address: 'APV. SIMON HERRERA', lat: -13.5165, lng: -71.9740 },
      { address: 'APV. JOSE OLAYA', lat: -13.5160, lng: -71.9750 },
      { address: 'APV. VALLECITO', lat: -13.5155, lng: -71.9760 },
    ],
  },
  // ZONA 04 - MANANA - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 04 - TURNO MAÑANA - L/M/V',
    zoneName: 'ZONA 04',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '09:40',
    waypoints: [
      { address: 'RECOJO DE RRSS DE VIA PUBLICA', lat: -13.5350, lng: -71.9650 },
      { address: 'REPUBLICA DE BOLIVIA, REPUBLICA DE URUGUAY AV. AMERICA', lat: -13.5360, lng: -71.9640 },
      { address: 'JR. RETIRO', lat: -13.5365, lng: -71.9635 },
      { address: 'AV. 24 DE JUNIO', lat: -13.5370, lng: -71.9630 },
      { address: 'URB. FIDERANDA', lat: -13.5375, lng: -71.9625 },
      { address: 'PARQUE INTI QAWARINA', lat: -13.5380, lng: -71.9620 },
      { address: 'URB. CUATRO TORRES', lat: -13.5385, lng: -71.9615 },
      { address: 'URB. SANTA TERESA PARTE ALTA', lat: -13.5390, lng: -71.9610 },
      { address: 'URB. LOS SAUCES (PROLOG. TUPAC AMARU)', lat: -13.5395, lng: -71.9605 },
      { address: 'URB. SANTA URSULA', lat: -13.5400, lng: -71.9600 },
      { address: 'PRONAA', lat: -13.5405, lng: -71.9595 },
      { address: 'URB. JOSE C. MARIATEGUI', lat: -13.5410, lng: -71.9590 },
      { address: 'AV. REPUBLICA DE PERU', lat: -13.5360, lng: -71.9645 },
      { address: 'URB. VILLA PERIODISTA', lat: -13.5415, lng: -71.9585 },
    ],
  },
  // ZONA 04 - MANANA - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 04 - TURNO MAÑANA - M/J/S',
    zoneName: 'ZONA 04',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:10',
    endTime: '10:40',
    waypoints: [
      { address: 'RECOJO DE RRSS VIA PUBLICA', lat: -13.5350, lng: -71.9650 },
      { address: 'URB. SAUCES URB. SANTA URSULA', lat: -13.5400, lng: -71.9600 },
      { address: 'URB. SANTA TERESA PARTE BAJA', lat: -13.5390, lng: -71.9610 },
      { address: 'AV. REP DE URUGUAY', lat: -13.5365, lng: -71.9635 },
      { address: 'REPUBLICA DE ECUADOR', lat: -13.5370, lng: -71.9630 },
      { address: 'AV. LAS AMERICAS', lat: -13.5375, lng: -71.9625 },
      { address: 'AV. REP. DE BOLIVIA', lat: -13.5380, lng: -71.9620 },
      { address: 'AV. REP. DE PARAGUAY', lat: -13.5385, lng: -71.9615 },
      { address: 'AV. REP. DE VENEZUELA', lat: -13.5390, lng: -71.9610 },
      { address: 'AV. REP. DE ARGENTINA', lat: -13.5395, lng: -71.9605 },
      { address: 'AV.REP. CHILE', lat: -13.5400, lng: -71.9600 },
      { address: 'AV. REP. DE COLOMBIA', lat: -13.5405, lng: -71.9595 },
      { address: 'VIA EXPRESA, SAN FERNANDO', lat: -13.5410, lng: -71.9590 },
      { address: 'EMPRESA COLA REAL', lat: -13.5415, lng: -71.9585 },
      { address: 'EMPRESA LECHE GLORIA', lat: -13.5420, lng: -71.9580 },
      { address: 'EMPRESA HELADOS ARTICA', lat: -13.5425, lng: -71.9575 },
    ],
  },
  // ZONA 05 - MANANA - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 05 - TURNO MAÑANA - L/M/V',
    zoneName: 'ZONA 05',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '10:00',
    waypoints: [
      { address: 'RECOJO DE RRSS DE VIA PUBLICA', lat: -13.5180, lng: -71.9600 },
      { address: 'PARQUE QUILLABAMBA', lat: -13.5175, lng: -71.9595 },
      { address: 'JR. ANTA', lat: -13.5170, lng: -71.9590 },
      { address: 'CALLE MARISCAL GAMARRA', lat: -13.5165, lng: -71.9585 },
      { address: 'RAMON CASTILLA', lat: -13.5160, lng: -71.9580 },
      { address: 'JR. LIBERTAD, JR. JUSTICIA', lat: -13.5155, lng: -71.9575 },
      { address: 'URB. SAN BORJA ALTA (JR IQUITOS, JR ANCHASH)', lat: -13.5150, lng: -71.9570 },
      { address: 'URB. SAN BORJA BAJA', lat: -13.5145, lng: -71.9565 },
      { address: 'URB. MATEO PUMACAHUA', lat: -13.5140, lng: -71.9560 },
      { address: 'AV. TUPAC AMARU', lat: -13.5240, lng: -71.9780 },
      { address: 'JR. COYA', lat: -13.5135, lng: -71.9555 },
      { address: 'JR. SICUANI', lat: -13.5130, lng: -71.9550 },
      { address: 'JR. PARURO, LAMAY, URUBAMBA', lat: -13.5125, lng: -71.9545 },
      { address: 'JR. ACOMAYO', lat: -13.5120, lng: -71.9540 },
      { address: 'PARQUE QUISPICANCHIS', lat: -13.5115, lng: -71.9535 },
    ],
  },
  // ZONA 05 - MANANA - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 05 - TURNO MAÑANA - M/J/S',
    zoneName: 'ZONA 05',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '10:00',
    waypoints: [
      { address: 'RECOJO DE RRSS DE VIA PUBLICA, AV. LA CULTURA', lat: -13.5180, lng: -71.9600 },
      { address: 'URB. LA COLINA', lat: -13.5175, lng: -71.9590 },
      { address: 'URB. ENTEL PERU', lat: -13.5170, lng: -71.9585 },
      { address: 'URB. SANTA BEATRIZ', lat: -13.5165, lng: -71.9580 },
      { address: 'URB. MORALES BERMUDEZ', lat: -13.5160, lng: -71.9575 },
      { address: 'AV. HUAMANTIANA', lat: -13.5155, lng: -71.9570 },
      { address: 'AV. TUPAC AMARU', lat: -13.5240, lng: -71.9780 },
      { address: 'JR. ESPINAR', lat: -13.5245, lng: -71.9775 },
      { address: 'JR. CANAS', lat: -13.5250, lng: -71.9770 },
      { address: 'PARQUE SAN SEBASTIAN', lat: -13.5145, lng: -71.9565 },
      { address: 'JR. LIBERTAD', lat: -13.5155, lng: -71.9575 },
      { address: 'AV. JUSTICIA', lat: -13.5140, lng: -71.9560 },
      { address: 'JR. CALCA', lat: -13.5135, lng: -71.9555 },
    ],
  },
  // ZONA 06 - REPECHAJE - LUNES, MIERCOLES, VIERNES
  {
    name: 'ZONA 06 - REPECHAJE - L/M/V',
    zoneName: 'ZONA 06 - REPECHAJE',
    dayPattern: 'LMV',
    shift: 'MANANA',
    startTime: '04:20',
    endTime: '08:50',
    waypoints: [
      { address: 'AV. 28 DE JULIO (BAJADA Y SUBIDA)', lat: -13.5190, lng: -71.9680 },
      { address: 'MERCADO TTIO Y TTIO NORTE', lat: -13.5195, lng: -71.9675 },
      { address: 'AV. LA LIBERTAD', lat: -13.5200, lng: -71.9670 },
      { address: 'AV. QOSQO', lat: -13.5205, lng: -71.9665 },
      { address: 'AV. PERU', lat: -13.5210, lng: -71.9660 },
      { address: 'AV. JORGE CHAVEZ', lat: -13.5185, lng: -71.9700 },
      { address: 'JR. UNION', lat: -13.5200, lng: -71.9670 },
      { address: 'AV. COSTANERA', lat: -13.5180, lng: -71.9710 },
      { address: 'AV. DANIEL PAIVA - URB. SIMON HERRERA', lat: -13.5170, lng: -71.9730 },
      { address: 'AV. VELASCO ASTETE - CCHH. HILARIO MENDIVIL', lat: -13.5260, lng: -71.9720 },
      { address: 'CONTORNO CERCO PERIMETRICO DE AEROPUERTO', lat: -13.5265, lng: -71.9750 },
      { address: 'URB. SOL NACIENTE', lat: -13.5310, lng: -71.9650 },
    ],
  },
  // ZONA 06 - REPECHAJE - MARTES, JUEVES, SABADO
  {
    name: 'ZONA 06 - REPECHAJE - M/J/S',
    zoneName: 'ZONA 06 - REPECHAJE',
    dayPattern: 'MJS',
    shift: 'MANANA',
    startTime: '04:10',
    endTime: '10:20',
    waypoints: [
      { address: 'OVALO PACHACUTEQ', lat: -13.5280, lng: -71.9670 },
      { address: 'AV. INFANCIA - AV. LA PAZ', lat: -13.5195, lng: -71.9665 },
      { address: 'AV. CONFRATERNIDAD Y PRIMAVERA', lat: -13.5205, lng: -71.9655 },
      { address: 'CALLEJON RETIRO', lat: -13.5365, lng: -71.9635 },
      { address: 'URB. FIDERANDA, URB. CUATRO TORRES', lat: -13.5375, lng: -71.9625 },
      { address: 'AV. PACHACUTEQ', lat: -13.5285, lng: -71.9665 },
      { address: 'AV. MANCO CCAPAC - AV. TULLUMAYO', lat: -13.5220, lng: -71.9640 },
      { address: 'AV. HUASCAR Y MERCADO DE WANCHAQ', lat: -13.5210, lng: -71.9655 },
      { address: 'AV. GARCILASO', lat: -13.5205, lng: -71.9660 },
      { address: 'AV. HUAYNA CAPAC - AV TACNA', lat: -13.5180, lng: -71.9685 },
      { address: 'DIAGONAL RAMON ZAVALETA', lat: -13.5235, lng: -71.9625 },
      { address: 'PLAZA TUPAC AMARU', lat: -13.5285, lng: -71.9665 },
      { address: 'CCHH. PACHACUTEQ', lat: -13.5280, lng: -71.9670 },
      { address: 'AV. LA CULTURA (PARTE ALTA HASTA D. ANGAMOS)', lat: -13.5310, lng: -71.9620 },
      { address: 'AV. LOS INCAS', lat: -13.5315, lng: -71.9615 },
      { address: 'AV. MICAELA BASTIDAS', lat: -13.5305, lng: -71.9630 },
      { address: 'AV. TOMASA TTITO CONDEMAYTA', lat: -13.5290, lng: -71.9650 },
      { address: 'AV. HUAYRUROPATA', lat: -13.5276, lng: -71.9667 },
      { address: 'LOCAL DE LIMPIEZA PUBLICA (ALATRISTA)', lat: -13.5240, lng: -71.9780 },
      { address: 'JR. IQUITOS, ANCASH', lat: -13.5150, lng: -71.9570 },
      { address: 'URB. SAN BORJA BAJA - AV. JR. ANTA', lat: -13.5145, lng: -71.9565 },
      { address: 'RESERBORIO LA FLORIDA, PARQ. QUILLABAMBA', lat: -13.5175, lng: -71.9595 },
      { address: 'PARQUE SICUANI, COYA, PARURO Y ACOMAYO', lat: -13.5120, lng: -71.9540 },
      { address: 'AV. TUPAC AMARU (PARTE ALTA)', lat: -13.5245, lng: -71.9785 },
      { address: 'URB. MATEO PUMACAHUA', lat: -13.5140, lng: -71.9560 },
    ],
  },
  // TURNO TARDE - LUNES, MIERCOLES, VIERNES
  {
    name: 'TURNO TARDE - L/M/V',
    zoneName: 'ZONA 01',
    dayPattern: 'LMV',
    shift: 'TARDE',
    startTime: '12:20',
    endTime: '16:30',
    waypoints: [
      { address: 'SUPERMERCADOS ORION, SUPER SOL PLAZA T. AMARU', lat: -13.5285, lng: -71.9665 },
      { address: 'REGION CUSCO', lat: -13.5300, lng: -71.9680 },
      { address: 'SUPER MERCADO SUPER SOL (AV. JORGE CHAVEZ)', lat: -13.5185, lng: -71.9700 },
      { address: 'MERCADO TTIO', lat: -13.5195, lng: -71.9675 },
      { address: 'CALLE CONSTANZA (CANASTA)', lat: -13.5305, lng: -71.9635 },
      { address: 'AV. LOS INCAS', lat: -13.5315, lng: -71.9615 },
      { address: 'ESSALUD', lat: -13.5270, lng: -71.9690 },
      { address: 'AV. MICAELA BASTIDAS', lat: -13.5305, lng: -71.9630 },
      { address: 'CCHH. PACHACUTEQ, PLAZA TUPAC AMARU', lat: -13.5280, lng: -71.9670 },
      { address: 'MERCADO DE WANCHAQ', lat: -13.5210, lng: -71.9655 },
    ],
  },
  // TURNO TARDE - MARTES, JUEVES, SABADO
  {
    name: 'TURNO TARDE - M/J/S',
    zoneName: 'ZONA 01',
    dayPattern: 'MJS',
    shift: 'TARDE',
    startTime: '12:20',
    endTime: '16:30',
    waypoints: [
      { address: 'PERU RAIL (JUEVES) ES SALUD', lat: -13.5270, lng: -71.9690 },
      { address: 'SUPERMERCADOS ORION (MARCAVALLE)', lat: -13.5335, lng: -71.9800 },
      { address: 'C. REFORMATORIO DE MENORES (MARCAVALLE)', lat: -13.5340, lng: -71.9810 },
      { address: 'MERCADO TTIO', lat: -13.5195, lng: -71.9675 },
      { address: 'AV. MICAELA BASTIDAS', lat: -13.5305, lng: -71.9630 },
      { address: 'CCHH. PACHACUTEQ, PLAZA TUPAC AMARU', lat: -13.5280, lng: -71.9670 },
      { address: 'MERCADO WANCHAQ', lat: -13.5210, lng: -71.9655 },
    ],
  },
  // FURGON HINO - LUNES, MIERCOLES, VIERNES
  {
    name: 'FURGON HINO - L/M/V',
    zoneName: 'ZONA 02',
    dayPattern: 'LMV',
    shift: 'FURGON',
    startTime: '04:00',
    endTime: '09:00',
    waypoints: [
      { address: 'RECOJO DE TIERRAS', lat: -13.5320, lng: -71.9820 },
      { address: 'URB. KENNIDE A URB. ENTEL URB. BEATRIS', lat: -13.5170, lng: -71.9585 },
      { address: 'JR. LIBERTAD AV JUSTICIA (PARTE BAJA)', lat: -13.5155, lng: -71.9575 },
      { address: 'AV. 28 DE JULIO (BAJADA Y SUBIDA)', lat: -13.5190, lng: -71.9680 },
      { address: 'AV PRINCIPALES Y RECOJO DE TACHOS DE BARRIDO', lat: -13.5200, lng: -71.9700 },
      { address: 'CALLE UNION', lat: -13.5200, lng: -71.9670 },
      { address: 'AV. COSTANERA AV. DANIEL PAIVA', lat: -13.5180, lng: -71.9710 },
      { address: 'URB. SIMON HERRERA', lat: -13.5165, lng: -71.9740 },
      { address: 'AV VELASCO ASTETE CCHH. HILARIO MINDIVIL', lat: -13.5260, lng: -71.9720 },
      { address: 'AV. JORGE CHAVES', lat: -13.5185, lng: -71.9700 },
      { address: 'AV LIBERTAD AV. PERU AV. COSQO', lat: -13.5205, lng: -71.9665 },
      { address: 'AV TUPAC AMARO URB. TTIO LA FLORIDA', lat: -13.5240, lng: -71.9780 },
    ],
  },
  // FURGON HINO - MARTES, JUEVES, SABADO
  {
    name: 'FURGON HINO - M/J/S',
    zoneName: 'ZONA 03',
    dayPattern: 'MJS',
    shift: 'FURGON',
    startTime: '04:00',
    endTime: '09:20',
    waypoints: [
      { address: 'RECOJO DE TIERRAS', lat: -13.5200, lng: -71.9680 },
      { address: 'AV. PRINCIPALES Y RECOJO DE TACHOS DE BARRIDO', lat: -13.5200, lng: -71.9700 },
      { address: 'ALAMEDA PACHACUTEQ', lat: -13.5215, lng: -71.9645 },
      { address: 'AV. TULLUMAYO', lat: -13.5220, lng: -71.9640 },
      { address: 'AV. LA CULTURA PARTE ALTA', lat: -13.5310, lng: -71.9620 },
      { address: 'AV. LOS INCAS - AV MICAELA BASTIDAS', lat: -13.5315, lng: -71.9615 },
      { address: 'PLAZA TUPAC AMARU', lat: -13.5285, lng: -71.9665 },
      { address: 'AV. GARCILASO, AV. HUASCAR', lat: -13.5205, lng: -71.9660 },
      { address: 'AV. PACHACUTEQ - AV. MANCO CAPAC', lat: -13.5285, lng: -71.9665 },
      { address: 'AV. TOMASA TTITO CONDEMAYTA', lat: -13.5290, lng: -71.9650 },
      { address: 'AV. HUAYRUROPATA', lat: -13.5276, lng: -71.9667 },
      { address: 'URB. CUATRO TORRES', lat: -13.5385, lng: -71.9615 },
      { address: 'AV. INFANCIA', lat: -13.5195, lng: -71.9665 },
      { address: 'URB. SAN BORJA (JR. IQUITOS Y JR. ANCASH)', lat: -13.5150, lng: -71.9570 },
      { address: 'JR. ANTA, AV. TUPAC AMARU', lat: -13.5240, lng: -71.9780 },
      { address: 'RESERVORIO DE FLORIDA, PARQUE QUILLABAMBA', lat: -13.5175, lng: -71.9595 },
    ],
  },
]

async function main() {
  console.log('Iniciando seed de rutas...')

  // Clean existing data
  await prisma.waypoint.deleteMany()
  await prisma.route.deleteMany()
  await prisma.schedule.deleteMany()
  await prisma.zone.deleteMany()

  console.log('Datos anteriores eliminados')

  // Create zones
  for (const zoneData of zones) {
    await prisma.zone.create({
      data: {
        name: zoneData.name,
        geometry: {
          type: 'Point',
          coordinates: [zoneData.lng, zoneData.lat],
        },
      },
    })
  }
  console.log(`Creadas ${zones.length} zonas`)

  // Get zone IDs
  const zoneRecords = await prisma.zone.findMany()
  const zoneMap = new Map(zoneRecords.map(z => [z.name, z.id]))

  // Create routes and waypoints
  let routeCount = 0
  for (const routeData of routes) {
    const zoneId = zoneMap.get(routeData.zoneName)
    if (!zoneId) {
      console.warn(`Zona no encontrada: ${routeData.zoneName}`)
      continue
    }

    const route = await prisma.route.create({
      data: {
        name: routeData.name,
        zoneId,
        description: `Turno: ${routeData.shift} - ${routeData.dayPattern}`,
        isActive: true,
      },
    })

    // Create waypoints
    for (let i = 0; i < routeData.waypoints.length; i++) {
      const wp = routeData.waypoints[i]
      await prisma.waypoint.create({
        data: {
          routeId: route.id,
          order: i + 1,
          lat: wp.lat,
          lng: wp.lng,
          address: wp.address,
        },
      })
    }

    routeCount++
  }
  console.log(`Creadas ${routeCount} rutas con waypoints`)

  // Create schedules
  const dayMap: Record<string, typeof Day[keyof typeof Day]> = {
    LUNES: 'LUNES',
    MARTES: 'MARTES',
    MIERCOLES: 'MIERCOLES',
    JUEVES: 'JUEVES',
    VIERNES: 'VIERNES',
    SABADO: 'SABADO',
  }

  const scheduleCombos = [
    { zones: ['ZONA 01', 'ZONA 02', 'ZONA 03', 'ZONA 04', 'ZONA 05', 'ZONA 06 - REPECHAJE'], days: ['LUNES', 'MIERCOLES', 'VIERNES'] as const, pattern: 'LMV' },
    { zones: ['ZONA 01', 'ZONA 02', 'ZONA 03', 'ZONA 04', 'ZONA 05', 'ZONA 06 - REPECHAJE'], days: ['MARTES', 'JUEVES', 'SABADO'] as const, pattern: 'MJS' },
  ]

  let scheduleCount = 0
  for (const combo of scheduleCombos) {
    for (const zoneName of combo.zones) {
      const zoneId = zoneMap.get(zoneName)
      if (!zoneId) continue

      for (const day of combo.days) {
        // Find route for this zone and pattern
        const routeName = routes.find(r =>
          r.zoneName === zoneName && r.dayPattern === combo.pattern
        )?.name

        if (!routeName) continue

        // Get start/end times from route
        const routeData = routes.find(r => r.name === routeName)
        if (!routeData) continue

        await prisma.schedule.create({
          data: {
            zoneId,
            day,
            shift: routeData.shift,
            startTime: routeData.startTime,
            endTime: routeData.endTime,
            serviceLabel: `Recojo ${routeData.shift === 'MANANA' ? 'Matutino' : routeData.shift === 'TARDE' ? 'Vespertino' : 'Furgon'}`,
            referenceStreet: routeName,
            mapLat: zones.find(z => z.name === zoneName)?.lat,
            mapLng: zones.find(z => z.name === zoneName)?.lng,
          },
        })
        scheduleCount++
      }
    }
  }

  // Create schedules for TURNO TARDE
  const tardeRoutes = routes.filter(r => r.shift === 'TARDE')
  for (const routeData of tardeRoutes) {
    const zoneId = zoneMap.get(routeData.zoneName)
    if (!zoneId) continue

    const days = routeData.dayPattern === 'LMV'
      ? ['LUNES', 'MIERCOLES', 'VIERNES'] as const
      : ['MARTES', 'JUEVES', 'SABADO'] as const

    for (const day of days) {
      await prisma.schedule.create({
        data: {
          zoneId,
          day,
          shift: 'TARDE',
          startTime: routeData.startTime,
          endTime: routeData.endTime,
          serviceLabel: 'Recojo Vespertino',
          referenceStreet: routeData.name,
          mapLat: zones.find(z => z.name === routeData.zoneName)?.lat,
          mapLng: zones.find(z => z.name === routeData.zoneName)?.lng,
        },
      })
      scheduleCount++
    }
  }

  // Create schedules for FURGON
  const furgonRoutes = routes.filter(r => r.shift === 'FURGON')
  for (const routeData of furgonRoutes) {
    const zoneId = zoneMap.get(routeData.zoneName)
    if (!zoneId) continue

    const days = routeData.dayPattern === 'LMV'
      ? ['LUNES', 'MIERCOLES', 'VIERNES'] as const
      : ['MARTES', 'JUEVES', 'SABADO'] as const

    for (const day of days) {
      await prisma.schedule.create({
        data: {
          zoneId,
          day,
          shift: 'FURGON',
          startTime: routeData.startTime,
          endTime: routeData.endTime,
          serviceLabel: 'Recojo Furgon',
          referenceStreet: routeData.name,
          mapLat: zones.find(z => z.name === routeData.zoneName)?.lat,
          mapLng: zones.find(z => z.name === routeData.zoneName)?.lng,
        },
      })
      scheduleCount++
    }
  }

  console.log(`Creadas ${scheduleCount} schedules`)
  console.log('Seed completado!')
}

main()
  .catch(console.error)
  .finally(() => process.exit(0))