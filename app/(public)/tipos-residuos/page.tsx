import { Metadata } from 'next'
import { Leaf, Recycle, Trash2, BatteryWarning, Info } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Tipos de Residuos | CleanCity',
  description: 'Aprende a clasificar los residuos correctamente para cuidar nuestra ciudad.',
}

const wasteCategories = [
  {
    id: 'organicos',
    title: 'Residuos Orgánicos',
    description: 'Restos de origen biológico que se descomponen naturalmente.',
    color: 'bg-green-100 text-green-700',
    borderColor: 'border-green-200',
    icon: <Leaf size={32} />,
    examples: ['Restos de frutas y verduras', 'Cáscaras de huevo', 'Restos de café o té', 'Hojas y ramas pequeñas']
  },
  {
    id: 'inorganicos-aprovechables',
    title: 'Inorgánicos Aprovechables',
    description: 'Materiales que pueden ser reciclados y tener una segunda vida útil.',
    color: 'bg-blue-100 text-blue-700',
    borderColor: 'border-blue-200',
    icon: <Recycle size={32} />,
    examples: ['Papel y cartón limpios', 'Botellas de plástico (PET)', 'Latas de aluminio', 'Envases de vidrio']
  },
  {
    id: 'inorganicos-no-aprovechables',
    title: 'No Aprovechables',
    description: 'Residuos que no se pueden reciclar y deben ir al relleno sanitario.',
    color: 'bg-slate-100 text-slate-700',
    borderColor: 'border-slate-200',
    icon: <Trash2 size={32} />,
    examples: ['Envolturas de golosinas', 'Papel higiénico usado', 'Pañales desechables', 'Cerámica rota']
  },
  {
    id: 'peligrosos',
    title: 'Residuos Peligrosos',
    description: 'Materiales que representan un riesgo para la salud o el medio ambiente.',
    color: 'bg-red-100 text-red-700',
    borderColor: 'border-red-200',
    icon: <BatteryWarning size={32} />,
    examples: ['Pilas y baterías', 'Focos y fluorescentes', 'Medicamentos vencidos', 'Envases de pintura o insecticidas']
  }
]

export default function TiposResiduosPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pt-24 pb-20 selection:bg-[#bbf7d0]">
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <section className="mb-16 text-center">
          <p className="text-sm uppercase tracking-[0.4em] text-[#2563eb] font-semibold mb-4">Educación Ambiental</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6">Guía de Clasificación de Residuos</h1>
          <p className="text-slate-600 text-lg max-w-3xl mx-auto leading-relaxed">
            Separar la basura en casa es el primer paso para una ciudad más limpia. 
            Conoce cómo clasificar tus residuos correctamente y facilita el trabajo de nuestros recolectores.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {wasteCategories.map((category) => (
            <div 
              key={category.id} 
              className={`rounded-3xl p-8 bg-white border-2 transition-all hover:shadow-xl hover:-translate-y-1 ${category.borderColor}`}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={`p-4 rounded-2xl ${category.color}`}>
                  {category.icon}
                </div>
                <h2 className="text-2xl font-bold text-slate-800">{category.title}</h2>
              </div>
              
              <p className="text-slate-600 mb-6 text-lg">{category.description}</p>
              
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <h3 className="font-semibold text-slate-700 mb-3 uppercase text-xs tracking-wider">Ejemplos Comunes:</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {category.examples.map((example, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-slate-600">
                      <div className={`w-1.5 h-1.5 rounded-full ${category.color.split(' ')[0]}`} />
                      <span className="text-sm font-medium">{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-cyan-900 rounded-[3rem] p-8 sm:p-12 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
              <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#grid)" />
            </svg>
          </div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <Info size={48} className="mx-auto mb-6 text-cyan-300" />
            <h2 className="text-3xl font-bold mb-4">¿Por qué es importante clasificar?</h2>
            <p className="text-cyan-100 text-lg leading-relaxed mb-8">
              Al separar tus residuos, permites que los materiales reciclables vuelvan a la cadena productiva, reduces el volumen de basura que llega al botadero y evitas la contaminación del suelo y agua por residuos peligrosos.
            </p>
          </div>
        </section>

      </div>
    </main>
  )
}
