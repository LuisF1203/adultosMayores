'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaBookOpen, 
  FaPlay, 
  FaClock,
  FaGraduationCap,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaCircle,
  FaTrophy,
  FaStar,
  FaRedo
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpleadoLayout from '@/components/layouts/EmpleadoLayout'

interface Curso {
  id: string
  titulo: string
  descripcion: string
  duracion: number
  nivel: string
  activo: boolean
  createdAt: string
  inscrito: boolean
  progreso: number
  completado: boolean
  inscripcionId: string | null
}

export default function EmpleadoCursosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPLEADO') {
      router.push('/unauthorized')
      return
    }
    fetchCursosDisponibles()
  }, [session, status, router])

  const fetchCursosDisponibles = async () => {
    try {
      const response = await fetch('/api/empleado/cursos')
      if (response.ok) {
        const data = await response.json()
        setCursos(data)
      } else {
        toast.error('Error al cargar los cursos disponibles')
      }
    } catch (error) {
      toast.error('Error al cargar los cursos disponibles')
    } finally {
      setLoading(false)
    }
  }

  const handleInscripcion = async (cursoId: string) => {
    try {
      const response = await fetch('/api/empleado/cursos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cursoId })
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(result.message)
        // Actualizar el estado local
        setCursos(prev => prev.map(curso => 
          curso.id === cursoId 
            ? { ...curso, inscrito: true, progreso: 0, completado: false }
            : curso
        ))
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al inscribirse al curso')
      }
    } catch (error) {
      toast.error('Error al inscribirse al curso')
    }
  }

  const handleReiniciarCurso = async (cursoId: string) => {
    try {
      const response = await fetch(`/api/empleado/cursos/${cursoId}/progreso`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'restart' })
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(result.message)
        // Actualizar el estado local
        setCursos(prev => prev.map(curso => 
          curso.id === cursoId 
            ? { ...curso, progreso: 0, completado: false }
            : curso
        ))
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al reiniciar el curso')
      }
    } catch (error) {
      toast.error('Error al reiniciar el curso')
    }
  }

  const filteredCursos = cursos.filter(curso => {
    const matchesSearch = curso.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         curso.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'disponibles' && !curso.inscrito) ||
                         (filterStatus === 'inscritos' && curso.inscrito && !curso.completado) ||
                         (filterStatus === 'completados' && curso.completado)
    return matchesSearch && matchesFilter
  })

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <EmpleadoLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Cursos Disponibles</h1>
          <p className="mt-2 text-gray-600">Explora e inscríbete a los cursos que tu empresa ha seleccionado</p>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar en mis cursos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                <option value="disponibles">Disponibles</option>
                <option value="inscritos">Inscritos</option>
                <option value="completados">Completados</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaBookOpen className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Cursos Disponibles</p>
                <p className="text-2xl font-bold text-gray-900">{cursos.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completados</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.filter(c => c.completado).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaClock className="text-yellow-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inscritos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.filter(c => c.inscrito).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaTrophy className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Progreso Promedio</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.length > 0 ? Math.round(cursos.reduce((acc, curso) => acc + curso.progreso, 0) / cursos.length) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de cursos */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Mis Cursos ({filteredCursos.length})</h3>
          </div>
          
          {filteredCursos.length === 0 ? (
            <div className="text-center py-12">
              <FaBookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No tienes cursos asignados</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' 
                  ? 'No se encontraron cursos con los filtros aplicados'
                  : 'Contacta a tu empresa para que te asignen cursos'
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
                        {curso.inscrito ? (
                          curso.completado ? (
                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 flex items-center">
                              <FaCheckCircle className="mr-1" />
                              Completado
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 flex items-center">
                              <FaCircle className="mr-1" />
                              Inscrito
                            </span>
                          )
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 flex items-center">
                            <FaStar className="mr-1" />
                            Disponible
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mb-3">{curso.descripcion}</p>
                      
                      {curso.inscrito && (
                        <>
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
                        </>
                      )}
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <FaClock className="text-xs" />
                          <span>{curso.duracion} minutos</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FaGraduationCap className="text-xs" />
                          <span>Disponible desde: {new Date(curso.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-6">
                      {curso.inscrito ? (
                        curso.completado ? (
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-2 text-green-600">
                              <FaTrophy className="text-xl" />
                              <span className="font-medium">¡Completado!</span>
                            </div>
                            <button
                              onClick={() => handleReiniciarCurso(curso.id)}
                              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors text-sm"
                            >
                              <FaRedo className="text-xs" />
                              <span>Repetir</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => router.push(`/empleado/cursos/${curso.id}`)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                          >
                            <FaPlay className="text-sm" />
                            <span>Continuar</span>
                          </button>
                        )
                      ) : (
                        <button
                          onClick={() => handleInscripcion(curso.id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                          <FaPlay className="text-sm" />
                          <span>Inscribirse</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </EmpleadoLayout>
  )
}
