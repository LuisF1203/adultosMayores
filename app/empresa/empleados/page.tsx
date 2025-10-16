'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaUsers, 
  FaSearch,
  FaFilter,
  FaChartBar,
  FaBookOpen,
  FaCheckCircle,
  FaClock,
  FaTrophy,
  FaEye,
  FaUserTie
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpresaLayout from '@/components/layouts/EmpresaLayout'

interface Empleado {
  id: string
  userId: string
  name: string
  email: string
  fechaIngreso: string
  estadisticas: {
    totalCursos: number
    cursosCompletados: number
    progresoPromedio: number
  }
  cursos: Array<{
    id: string
    titulo: string
    nivel: string
    duracion: number
    progreso: number
    completado: boolean
    fechaInscripcion: string
  }>
}

export default function EmpresaEmpleadosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPRESA') {
      router.push('/unauthorized')
      return
    }
    fetchEmpleados()
  }, [session, status, router])

  const fetchEmpleados = async () => {
    try {
      const response = await fetch('/api/empresa/empleados')
      if (response.ok) {
        const data = await response.json()
        setEmpleados(data)
      } else {
        toast.error('Error al cargar los empleados')
      }
    } catch (error) {
      toast.error('Error al cargar los empleados')
    } finally {
      setLoading(false)
    }
  }

  const filteredEmpleados = empleados.filter(empleado => {
    const matchesSearch = empleado.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         empleado.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'activos' && empleado.estadisticas.totalCursos > 0) ||
                         (filterStatus === 'sin_cursos' && empleado.estadisticas.totalCursos === 0)
    return matchesSearch && matchesFilter
  })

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
    <EmpresaLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mis Empleados</h1>
          <p className="mt-2 text-gray-600">Gestiona y supervisa el progreso de tus empleados</p>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar empleados..."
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
                <option value="all">Todos los empleados</option>
                <option value="activos">Con cursos asignados</option>
                <option value="sin_cursos">Sin cursos asignados</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUsers className="text-blue-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Empleados</p>
                <p className="text-2xl font-bold text-gray-900">{empleados.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Empleados Activos</p>
                <p className="text-2xl font-bold text-gray-900">
                  {empleados.filter(e => e.estadisticas.totalCursos > 0).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaBookOpen className="text-purple-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Cursos Asignados</p>
                <p className="text-2xl font-bold text-gray-900">
                  {empleados.reduce((acc, empleado) => acc + empleado.estadisticas.totalCursos, 0)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaTrophy className="text-yellow-600 text-xl" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Progreso Promedio</p>
                <p className="text-2xl font-bold text-gray-900">
                  {empleados.length > 0 ? Math.round(empleados.reduce((acc, empleado) => acc + empleado.estadisticas.progresoPromedio, 0) / empleados.length) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de empleados */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Empleados ({filteredEmpleados.length})</h3>
          </div>
          
          {filteredEmpleados.length === 0 ? (
            <div className="text-center py-12">
              <FaUsers className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay empleados</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' 
                  ? 'No se encontraron empleados con los filtros aplicados'
                  : 'No tienes empleados registrados aún'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredEmpleados.map((empleado, index) => (
                <motion.div
                  key={empleado.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <FaUserTie className="text-blue-600" />
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{empleado.name}</h4>
                          <p className="text-sm text-gray-500">{empleado.email}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <FaBookOpen className="text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {empleado.estadisticas.totalCursos} cursos
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FaCheckCircle className="text-green-500" />
                          <span className="text-sm text-gray-600">
                            {empleado.estadisticas.cursosCompletados} completados
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <FaChartBar className="text-blue-500" />
                          <span className="text-sm text-gray-600">
                            {empleado.estadisticas.progresoPromedio}% promedio
                          </span>
                        </div>
                      </div>

                      {/* Cursos del empleado */}
                      {empleado.cursos.length > 0 && (
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium text-gray-700">Cursos:</h5>
                          <div className="space-y-2">
                            {empleado.cursos.slice(0, 3).map((curso) => (
                              <div key={curso.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">{curso.titulo}</p>
                                  <div className="flex items-center space-x-2 mt-1">
                                    <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                      <div 
                                        className={`h-1.5 rounded-full transition-all duration-300 ${getProgresoColor(curso.progreso)}`}
                                        style={{ width: `${curso.progreso}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-xs text-gray-500">{curso.progreso}%</span>
                                    {curso.completado && (
                                      <FaCheckCircle className="text-green-500 text-xs" />
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {empleado.cursos.length > 3 && (
                              <p className="text-xs text-gray-500">
                                +{empleado.cursos.length - 3} cursos más...
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-6">
                      <button
                        onClick={() => router.push(`/empresa/empleados/${empleado.id}`)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Ver detalles"
                      >
                        <FaEye className="text-lg" />
                      </button>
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
