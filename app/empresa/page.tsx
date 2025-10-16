'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import EmpresaLayout from '@/components/layouts/EmpresaLayout'
import { FaBuilding, FaUsers, FaBookOpen, FaChartBar, FaRocket, FaTrophy, FaStar } from 'react-icons/fa'
import { motion } from 'framer-motion'
import { toast } from 'sonner'

interface DashboardData {
  estadisticas: {
    totalEmpleados: number
    cursosSeleccionados: number
    cursosDisponibles: number
    cursosCompletados: number
    progresoPromedio: number
  }
  cursosPopulares: Array<{
    id: string
    titulo: string
    inscripciones: number
    completados: number
  }>
  empleadosTop: Array<{
    id: string
    name: string
    email: string
    cursosCompletados: number
    progresoPromedio: number
  }>
}

export default function EmpresaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPRESA') {
      router.push('/unauthorized')
      return
    }
    fetchDashboardData()
  }, [session, status, router])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/empresa/dashboard')
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      } else {
        toast.error('Error al cargar las estadísticas')
      }
    } catch (error) {
      toast.error('Error al cargar las estadísticas')
    } finally {
      setLoading(false)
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
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {/* Gestión de Empleados */}
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              whileHover={{ scale: 1.05, y: -8 }}
              className="bg-white rounded-3xl p-8 shadow-xl border-4 border-green-200"
            >
              <div className="text-center">
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="flex justify-center mb-6"
                >
                  <div className="p-4 bg-green-500 rounded-2xl shadow-lg">
                    <FaUsers className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaUsers className="inline mr-2" />
                  Mis Empleados
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Gestiona los empleados de tu empresa
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  onClick={() => router.push('/empresa/empleados')}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-200 rounded-2xl shadow-lg"
                >
                  <FaUsers className="inline mr-2" />
                  Ver Empleados
                </motion.button>
              </div>
            </motion.div>

            {/* Cursos Disponibles */}
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              whileHover={{ scale: 1.05, y: -8 }}
              className="bg-white rounded-3xl p-8 shadow-xl border-4 border-orange-200"
            >
              <div className="text-center">
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="flex justify-center mb-6"
                >
                  <div className="p-4 bg-orange-500 rounded-2xl shadow-lg">
                    <FaBookOpen className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaBookOpen className="inline mr-2" />
                  Cursos Disponibles
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Ver cursos disponibles para tus empleados
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  onClick={() => router.push('/empresa/cursos')}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200 rounded-2xl shadow-lg"
                >
                  <FaBookOpen className="inline mr-2" />
                  Ver Cursos
                </motion.button>
              </div>
            </motion.div>

            {/* Progreso de Empleados */}
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.1 }}
              whileHover={{ scale: 1.05, y: -8 }}
              className="bg-white rounded-3xl p-8 shadow-xl border-4 border-purple-200"
            >
              <div className="text-center">
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 15 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="flex justify-center mb-6"
                >
                  <div className="p-4 bg-purple-500 rounded-2xl shadow-lg">
                    <FaChartBar className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaChartBar className="inline mr-2" />
                  Progreso
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Ver el progreso de tus empleados en los cursos
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  onClick={() => router.push('/empresa/empleados')}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-purple-500 hover:bg-purple-600 focus:outline-none focus:ring-4 focus:ring-purple-200 rounded-2xl shadow-lg"
                >
                  <FaChartBar className="inline mr-2" />
                  Ver Progreso
                </motion.button>
              </div>
            </motion.div>
          </motion.div>

          {/* Estadísticas de la Empresa */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.3 }}
            className="mt-12 bg-white rounded-3xl p-8 shadow-xl border-4 border-blue-200"
          >
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-6">
                <FaTrophy className="inline mr-2" />
                Estadísticas de tu Empresa
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-green-100 rounded-2xl inline-block mb-4">
                    <FaUsers className="h-8 w-8 text-green-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{dashboardData?.estadisticas.totalEmpleados || 0}</h4>
                  <p className="text-gray-600">Empleados Activos</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-orange-100 rounded-2xl inline-block mb-4">
                    <FaBookOpen className="h-8 w-8 text-orange-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{dashboardData?.estadisticas.cursosSeleccionados || 0}</h4>
                  <p className="text-gray-600">Cursos Seleccionados</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-purple-100 rounded-2xl inline-block mb-4">
                    <FaTrophy className="h-8 w-8 text-purple-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{dashboardData?.estadisticas.cursosCompletados || 0}</h4>
                  <p className="text-gray-600">Cursos Completados</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-yellow-100 rounded-2xl inline-block mb-4">
                    <FaStar className="h-8 w-8 text-yellow-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{dashboardData?.estadisticas.progresoPromedio || 0}%</h4>
                  <p className="text-gray-600">Progreso Promedio</p>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Cursos Destacados */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.5 }}
            className="mt-12 bg-white rounded-3xl p-8 shadow-xl border-4 border-green-200"
          >
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-8">
                <FaStar className="inline mr-2" />
                Cursos Más Populares
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {dashboardData?.cursosPopulares.length ? (
                  dashboardData.cursosPopulares.map((curso, index) => {
                    const colores = ['green', 'blue', 'orange']
                    const color = colores[index % colores.length]
                    const porcentajeCompletado = curso.inscripciones > 0 
                      ? Math.round((curso.completados / curso.inscripciones) * 100)
                      : 0

                    return (
                      <motion.div 
                        key={curso.id}
                        whileHover={{ scale: 1.05, y: -5 }}
                        className={`bg-${color}-50 rounded-2xl p-6 border-2 border-${color}-200`}
                      >
                        <div className="flex justify-center mb-4">
                          <div className={`p-3 bg-${color}-500 rounded-xl`}>
                            <FaBookOpen className="h-8 w-8 text-white" />
                          </div>
                        </div>
                        <h4 className="text-xl font-bold text-gray-800 mb-2">{curso.titulo}</h4>
                        <p className="text-gray-600 mb-4">{curso.inscripciones} inscripciones</p>
                        <div className="flex justify-between items-center">
                          <span className={`text-${color}-600 font-bold`}>{porcentajeCompletado}% completado</span>
                          <FaRocket className={`text-${color}-500`} />
                        </div>
                      </motion.div>
                    )
                  })
                ) : (
                  <div className="col-span-3 text-center py-8">
                    <FaBookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500">No hay cursos asignados aún</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
      </div>
    </EmpresaLayout>
  )
}