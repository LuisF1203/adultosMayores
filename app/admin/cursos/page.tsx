'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaPlus, 
  FaBookOpen, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaClock,
  FaGraduationCap,
  FaUsers,
  FaSearch,
  FaFilter
} from 'react-icons/fa'
import { toast } from 'sonner'
import AdminLayout from '@/components/layouts/AdminLayout'

interface Curso {
  id: string
  titulo: string
  descripcion: string
  duracion: number
  nivel: string
  activo: boolean
  createdAt: string
  inscripciones: number
}

export default function AdminCursosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterLevel, setFilterLevel] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'ADMIN') {
      router.push('/unauthorized')
      return
    }
    fetchCursos()
  }, [session, status, router])

  const fetchCursos = async () => {
    try {
      const response = await fetch('/api/cursos')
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

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este curso?')) return
    
    try {
      const response = await fetch(`/api/cursos/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        toast.success('Curso eliminado correctamente')
        fetchCursos()
      } else {
        toast.error('Error al eliminar el curso')
      }
    } catch (error) {
      toast.error('Error al eliminar el curso')
    }
  }


  const filteredCursos = cursos.filter(curso => {
    const matchesSearch = curso.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         curso.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterLevel === 'all' || curso.nivel === filterLevel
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestión de Cursos</h1>
              <p className="mt-2 text-gray-600">Administra todos los cursos de la plataforma</p>
            </div>
            <button
              onClick={() => router.push('/admin/cursos/crear')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <FaPlus className="text-lg" />
              <span>Nuevo Curso</span>
            </button>
          </div>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaBookOpen className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Cursos</p>
                <p className="text-2xl font-bold text-gray-900">{cursos.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaGraduationCap className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Cursos Activos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.filter(c => c.activo).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaUsers className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Inscripciones</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.reduce((acc, curso) => acc + curso.inscripciones, 0)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <FaClock className="text-orange-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Duración Promedio</p>
                <p className="text-2xl font-bold text-gray-900">
                  {cursos.length > 0 ? Math.round(cursos.reduce((acc, curso) => acc + curso.duracion, 0) / cursos.length) : 0} min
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay cursos</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterLevel !== 'all' 
                  ? 'No se encontraron cursos con los filtros aplicados'
                  : 'Comienza creando tu primer curso'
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
                      <div className="flex items-center space-x-3">
                        <h4 className="text-lg font-semibold text-gray-900">{curso.titulo}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getNivelColor(curso.nivel)}`}>
                          {curso.nivel}
                        </span>
                        {!curso.activo && (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                            Inactivo
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-gray-600">{curso.descripcion}</p>
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <FaClock className="text-xs" />
                          <span>{curso.duracion} minutos</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FaUsers className="text-xs" />
                          <span>{curso.inscripciones} inscripciones</span>
                        </div>
                        <span>Creado: {new Date(curso.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => router.push(`/admin/cursos/${curso.id}`)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <FaEye className="text-lg" />
                      </button>
                      <button
                        onClick={() => router.push(`/admin/cursos/${curso.id}/edit`)}
                        className="p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                        title="Editar curso"
                      >
                        <FaEdit className="text-lg" />
                      </button>
                      <button
                        onClick={() => handleDelete(curso.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar curso"
                      >
                        <FaTrash className="text-lg" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

    </AdminLayout>
  )
}
