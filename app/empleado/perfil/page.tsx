'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaUser,
  FaEnvelope,
  FaBuilding,
  FaCalendarAlt,
  FaEdit,
  FaSave,
  FaTimes,
  FaGraduationCap,
  FaTrophy,
  FaChartLine,
  FaBookOpen,
  FaClock,
  FaStar
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpleadoLayout from '@/components/layouts/EmpleadoLayout'

interface PerfilData {
  id: string
  name: string
  email: string
  empresa: {
    id: string
    nombre: string
  }
  fechaIngreso: string
  cursosCompletados: number
  cursosEnProgreso: number
  totalCursos: number
  promedioPuntuacion: number
  tiempoTotalEstudio: number
}

export default function EmpleadoPerfilPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [perfil, setPerfil] = useState<PerfilData | null>(null)
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  })

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPLEADO') {
      router.push('/unauthorized')
      return
    }
    fetchPerfil()
  }, [session, status, router])

  const fetchPerfil = async () => {
    try {
      const response = await fetch('/api/empleado/perfil')
      if (response.ok) {
        const data = await response.json()
        setPerfil(data)
        setFormData({
          name: data.name,
          email: data.email
        })
      } else {
        toast.error('Error al cargar el perfil')
      }
    } catch (error) {
      toast.error('Error al cargar el perfil')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    setEditando(true)
  }

  const handleCancel = () => {
    setEditando(false)
    setFormData({
      name: perfil?.name || '',
      email: perfil?.email || ''
    })
  }

  const handleSave = async () => {
    try {
      const response = await fetch('/api/empleado/perfil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const data = await response.json()
        setPerfil(prev => prev ? { ...prev, ...data } : null)
        setEditando(false)
        toast.success('Perfil actualizado correctamente')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al actualizar el perfil')
      }
    } catch (error) {
      toast.error('Error al actualizar el perfil')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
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

  if (!perfil) {
    return (
      <EmpleadoLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar el perfil</h2>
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
          <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
          <p className="mt-2 text-gray-600">Gestiona tu información personal y revisa tu progreso</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información Personal */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <FaUser className="h-6 w-6 text-blue-600" />
                  </div>
                  <span>Información Personal</span>
                </h2>
                {!editando ? (
                  <button
                    onClick={handleEdit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <FaEdit className="text-sm" />
                    <span>Editar</span>
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSave}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <FaSave className="text-sm" />
                      <span>Guardar</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <FaTimes className="text-sm" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {/* Nombre */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre completo
                  </label>
                  {editando ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  ) : (
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                      <FaUser className="text-gray-400" />
                      <span className="text-gray-900">{perfil.name}</span>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correo electrónico
                  </label>
                  {editando ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  ) : (
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                      <FaEnvelope className="text-gray-400" />
                      <span className="text-gray-900">{perfil.email}</span>
                    </div>
                  )}
                </div>

                {/* Empresa */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Empresa
                  </label>
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <FaBuilding className="text-gray-400" />
                    <span className="text-gray-900">{perfil.empresa.nombre}</span>
                  </div>
                </div>

                {/* Fecha de ingreso */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha de ingreso
                  </label>
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <FaCalendarAlt className="text-gray-400" />
                    <span className="text-gray-900">{formatDate(perfil.fechaIngreso)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Estadísticas */}
          <div className="space-y-6">
            {/* Resumen de Progreso */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <FaChartLine className="text-blue-600" />
                <span>Resumen de Progreso</span>
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Cursos Completados</span>
                  <span className="font-bold text-green-600">{perfil.cursosCompletados}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">En Progreso</span>
                  <span className="font-bold text-blue-600">{perfil.cursosEnProgreso}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Cursos</span>
                  <span className="font-bold text-gray-900">{perfil.totalCursos}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Promedio</span>
                  <span className="font-bold text-purple-600">{perfil.promedioPuntuacion}%</span>
                </div>
              </div>
            </motion.div>

            {/* Tiempo de Estudio */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <FaClock className="text-orange-600" />
                <span>Tiempo de Estudio</span>
              </h3>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {formatTime(perfil.tiempoTotalEstudio)}
                </div>
                <p className="text-gray-600 text-sm">Tiempo total invertido</p>
              </div>
            </motion.div>

            {/* Logros */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <FaTrophy className="text-yellow-600" />
                <span>Logros</span>
              </h3>
              
              <div className="space-y-3">
                {perfil.cursosCompletados >= 1 && (
                  <div className="flex items-center space-x-3 text-green-600">
                    <FaGraduationCap className="text-sm" />
                    <span className="text-sm">Primer curso completado</span>
                  </div>
                )}
                {perfil.cursosCompletados >= 5 && (
                  <div className="flex items-center space-x-3 text-blue-600">
                    <FaTrophy className="text-sm" />
                    <span className="text-sm">5 cursos completados</span>
                  </div>
                )}
                {perfil.promedioPuntuacion >= 90 && (
                  <div className="flex items-center space-x-3 text-purple-600">
                    <FaStar className="text-sm" />
                    <span className="text-sm">Excelente rendimiento</span>
                  </div>
                )}
                {perfil.tiempoTotalEstudio >= 300 && (
                  <div className="flex items-center space-x-3 text-orange-600">
                    <FaClock className="text-sm" />
                    <span className="text-sm">5+ horas de estudio</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </EmpleadoLayout>
  )
}
