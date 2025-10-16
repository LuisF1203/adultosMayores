'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaBookOpen, 
  FaEye, 
  FaClock,
  FaGraduationCap,
  FaUsers,
  FaSearch,
  FaFilter,
  FaPlay,
  FaTrash
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpresaLayout from '@/components/layouts/EmpresaLayout'

interface Curso {
  id: string
  titulo: string
  descripcion: string
  duracion: number
  nivel: string
  activo: boolean
  createdAt: string
  inscripciones: number
  seleccionado: boolean
  disponible: boolean
}

export default function EmpresaCursosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLevel, setFilterLevel] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPRESA') {
      router.push('/unauthorized')
      return
    }
    fetchCursos()
  }, [session, status, router])

  const fetchCursos = async () => {
    try {
      const response = await fetch('/api/empresa/cursos')
      if (response.ok) {
        const data = await response.json()
        setCursos(data)
      } else {
        toast.error('Error al cargar los cursos')
      }
    } catch (error) {
      toast.error('Error al cargar los cursos')
    } finally {
      setLoading(false)
    }
  }

  const filteredCursos = cursos.filter(curso => {
    const matchesSearch = curso.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         curso.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterLevel === 'all' || curso.nivel === filterLevel
    return matchesSearch && matchesFilter && curso.activo
  })

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'Básico': return 'bg-green-100 text-green-800'
      case 'Intermedio': return 'bg-yellow-100 text-yellow-800'
      case 'Avanzado': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleSeleccionarCurso = async (cursoId: string, seleccionar: boolean) => {
    try {
      const response = await fetch('/api/empresa/cursos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cursoId,
          seleccionar
        })
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(result.message)
        // Actualizar el estado local
        setCursos(prev => prev.map(curso => 
          curso.id === cursoId 
            ? { ...curso, seleccionado: result.seleccionado, disponible: result.disponible }
            : curso
        ))
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al actualizar la selección del curso')
      }
    } catch (error) {
      toast.error('Error al actualizar la selección del curso')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <EmpresaLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Cursos Disponibles</h1>
          <p className="mt-2 text-gray-600">Selecciona qué cursos estarán disponibles para tus empleados</p>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar cursos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <FaFilter className="text-gray-400" />
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Todos los niveles</option>
                <option value="Básico">Básico</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaBookOpen className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Cursos Seleccionados</p>
                <p className="text-2xl font-bold text-gray-900">{cursos.filter(c => c.seleccionado).length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaUsers className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Cursos Disponibles</p>
                <p className="text-2xl font-bold text-gray-900">{cursos.filter(c => c.disponible).length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaClock className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Inscripciones</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.reduce((acc, curso) => acc + curso.inscripciones, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de cursos */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Cursos ({filteredCursos.length})</h3>
          </div>
          
          {filteredCursos.length === 0 ? (
            <div className="text-center py-12">
              <FaBookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay cursos disponibles</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterLevel !== 'all' 
                  ? 'No se encontraron cursos con los filtros aplicados'
                  : 'No hay cursos activos en este momento'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
              {filteredCursos.map((curso, index) => (
                <motion.div
                  key={curso.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">{curso.titulo}</h4>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getNivelColor(curso.nivel)}`}>
                            {curso.nivel}
                          </span>
                          {curso.seleccionado && (
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              curso.disponible 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {curso.disponible ? 'Disponible' : 'Seleccionado'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{curso.descripcion}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <FaClock className="mr-2" />
                        <span>{curso.duracion} minutos</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <FaUsers className="mr-2" />
                        <span>{curso.inscripciones} inscripciones</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/empresa/cursos/${curso.id}`)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                        >
                          <FaEye className="text-sm" />
                          <span>Ver Detalles</span>
                        </button>
                      </div>
                      
                      <div className="flex space-x-2">
                        {!curso.seleccionado ? (
                          <button
                            onClick={() => handleSeleccionarCurso(curso.id, true)}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                          >
                            <FaPlay className="text-sm" />
                            <span>Seleccionar</span>
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleSeleccionarCurso(curso.id, true)}
                              className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2 ${
                                curso.disponible
                                  ? 'bg-gray-600 hover:bg-gray-700 text-white'
                                  : 'bg-green-600 hover:bg-green-700 text-white'
                              }`}
                            >
                              <FaPlay className="text-sm" />
                              <span>{curso.disponible ? 'Desactivar' : 'Activar'}</span>
                            </button>
                            <button
                              onClick={() => handleSeleccionarCurso(curso.id, false)}
                              className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                            >
                              <FaTrash className="text-sm" />
                              <span>Deseleccionar</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </EmpresaLayout>
  )
}
