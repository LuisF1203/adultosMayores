'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaChartLine,
  FaTrophy,
  FaClock,
  FaBookOpen,
  FaGraduationCap,
  FaStar,
  FaCalendarAlt,
  FaFilter,
  FaSearch,
  FaEye,
  FaRedo,
  FaQuestionCircle,
  FaCheckCircle
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpleadoLayout from '@/components/layouts/EmpleadoLayout'

interface ProgresoData {
  estadisticas: {
    cursosCompletados: number
    cursosEnProgreso: number
    totalCursos: number
    promedioPuntuacion: number
    tiempoTotalEstudio: number
    rachaActual: number
    mejorRacha: number
    totalRespuestas: number
    respuestasCorrectas: number
    porcentajeRespuestasCorrectas: number
  }
  cursos: Array<{
    id: string
    titulo: string
    nivel: string
    progreso: number
    completado: boolean
    fechaInicio: string
    fechaCompletado?: string
    puntuacion?: number
    intentos: number
  }>
  logros: Array<{
    id: string
    titulo: string
    descripcion: string
    icono: string
    desbloqueado: boolean
    fechaDesbloqueo?: string
  }>
}

export default function EmpleadoProgresoPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [progreso, setProgreso] = useState<ProgresoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPLEADO') {
      router.push('/unauthorized')
      return
    }
    fetchProgreso()
  }, [session, status, router])

  const fetchProgreso = async () => {
    try {
      const response = await fetch('/api/empleado/progreso')
      if (response.ok) {
        const data = await response.json()
        setProgreso(data)
      } else {
        toast.error('Error al cargar el progreso')
      }
    } catch (error) {
      toast.error('Error al cargar el progreso')
    } finally {
      setLoading(false)
    }
  }

  const filteredCursos = progreso?.cursos.filter(curso => {
    const matchesSearch = curso.titulo.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'completados' && curso.completado) ||
                         (filterStatus === 'en_progreso' && !curso.completado)
    return matchesSearch && matchesFilter
  }) || []

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'Básico': return 'bg-green-100 text-green-800'
      case 'Intermedio': return 'bg-yellow-100 text-yellow-800'
      case 'Avanzado': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getProgresoColor = (progreso: number) => {
    if (progreso === 100) return 'bg-green-500'
    if (progreso >= 50) return 'bg-yellow-500'
    return 'bg-blue-500'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!progreso) {
    return (
      <EmpleadoLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar el progreso</h2>
          <button
            onClick={() => router.push('/empleado')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Volver al Dashboard
          </button>
        </div>
      </EmpleadoLayout>
    )
  }

  return (
    <EmpleadoLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mi Progreso</h1>
          <p className="mt-2 text-gray-600">Revisa tu avance y logros en el aprendizaje</p>
        </div>

        {/* Estadísticas Generales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <FaTrophy className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Completados</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.cursosCompletados}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <FaBookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">En Progreso</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.cursosEnProgreso}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-purple-100 rounded-xl">
                <FaChartLine className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Promedio</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.promedioPuntuacion}%</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-orange-100 rounded-xl">
                <FaClock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Tiempo Total</p>
                <p className="text-2xl font-bold text-gray-900">{formatTime(progreso.estadisticas.tiempoTotalEstudio)}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Estadísticas Detalladas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-indigo-100 rounded-xl">
                <FaQuestionCircle className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Preguntas Respondidas</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.totalRespuestas}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <FaCheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Respuestas Correctas</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.respuestasCorrectas}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <FaStar className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Precisión</p>
                <p className="text-2xl font-bold text-gray-900">{progreso.estadisticas.porcentajeRespuestasCorrectas}%</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Racha de Aprendizaje */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-blue-600 rounded-2xl shadow-lg p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Racha de Aprendizaje</h3>
              <p className="text-blue-100 mb-4">Mantén tu motivación con días consecutivos de estudio</p>
              <div className="flex items-center space-x-6">
                <div>
                  <p className="text-blue-100 text-sm">Racha Actual</p>
                  <p className="text-3xl font-bold">{progreso.estadisticas.rachaActual} días</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm">Mejor Racha</p>
                  <p className="text-3xl font-bold">{progreso.estadisticas.mejorRacha} días</p>
                </div>
              </div>
            </div>
            <div className="text-6xl opacity-20">
              <FaStar />
            </div>
          </div>
        </motion.div>

        {/* Filtros y Búsqueda */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar cursos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <FaFilter className="text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los cursos</option>
                <option value="completados">Completados</option>
                <option value="en_progreso">En Progreso</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Lista de Cursos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-white rounded-2xl shadow-lg"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Mis Cursos ({filteredCursos.length})</h3>
          </div>
          
          {filteredCursos.length === 0 ? (
            <div className="text-center py-12">
              <FaBookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay cursos</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' 
                  ? 'No se encontraron cursos con los filtros aplicados'
                  : 'Aún no tienes cursos asignados'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredCursos.map((curso, index) => (
                <motion.div
                  key={curso.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{curso.titulo}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getNivelColor(curso.nivel)}`}>
                          {curso.nivel}
                        </span>
                        {curso.completado ? (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 flex items-center">
                            <FaTrophy className="mr-1" />
                            Completado
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 flex items-center">
                            <FaClock className="mr-1" />
                            En Progreso
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-500 mb-3">
                        <div className="flex items-center space-x-1">
                          <FaCalendarAlt className="text-xs" />
                          <span>Iniciado: {formatDate(curso.fechaInicio)}</span>
                        </div>
                        {curso.fechaCompletado && (
                          <div className="flex items-center space-x-1">
                            <FaTrophy className="text-xs" />
                            <span>Completado: {formatDate(curso.fechaCompletado)}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-1">
                          <FaRedo className="text-xs" />
                          <span>{curso.intentos} intentos</span>
                        </div>
                      </div>
                      
                      {/* Barra de progreso */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                          <span>Progreso</span>
                          <span>{curso.progreso}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${getProgresoColor(curso.progreso)}`}
                            style={{ width: `${curso.progreso}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      {curso.puntuacion && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Puntuación: </span>
                          <span className="text-purple-600 font-semibold">{curso.puntuacion}%</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-6">
                      <button
                        onClick={() => router.push(`/empleado/cursos/${curso.id}`)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                      >
                        <FaEye className="text-sm" />
                        <span>{curso.completado ? 'Ver' : 'Continuar'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Logros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
            <FaTrophy className="text-yellow-600" />
            <span>Logros Desbloqueados</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {progreso.logros.map((logro, index) => (
              <motion.div
                key={logro.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  logro.desbloqueado 
                    ? 'border-yellow-200 bg-yellow-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    logro.desbloqueado ? 'bg-yellow-100' : 'bg-gray-100'
                  }`}>
                    <FaTrophy className={`h-5 w-5 ${
                      logro.desbloqueado ? 'text-yellow-600' : 'text-gray-400'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold ${
                      logro.desbloqueado ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {logro.titulo}
                    </h4>
                    <p className={`text-sm ${
                      logro.desbloqueado ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {logro.descripcion}
                    </p>
                    {logro.desbloqueado && logro.fechaDesbloqueo && (
                      <p className="text-xs text-yellow-600 mt-1">
                        Desbloqueado: {formatDate(logro.fechaDesbloqueo)}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </EmpleadoLayout>
  )
}
