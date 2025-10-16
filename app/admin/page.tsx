'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import AdminLayout from '@/components/layouts/AdminLayout'
import { FaBuilding, FaUsers, FaChartBar, FaTrophy, FaBookOpen, FaGraduationCap } from 'react-icons/fa'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { toast } from 'sonner'

interface DashboardStats {
  totalEmpresas: number
  totalEmpleados: number
  totalCursos: number
  cursosActivos: number
  totalInscripciones: number
  inscripcionesCompletadas: number
  tasaCompletacion: number
  empleadosActivos: number
  promedioEmpleadosPorEmpresa: number
  empleadosNuevos: number
  empresasNuevas: number
}

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return
    
    if (!session) {
      router.push('/login')
      return
    }

    if (session.user.role !== 'ADMIN') {
      router.push('/unauthorized')
      return
    }

    fetchStats()
  }, [session, status, router])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/dashboard')
      if (!response.ok) {
        throw new Error('Error al obtener estadísticas')
      }
      const data = await response.json()
      setStats(data.estadisticas)
    } catch (error) {
      console.error('Error al obtener estadísticas:', error)
      toast.error('Error al cargar las estadísticas')
    } finally {
      setLoading(false)
    }
  }
  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Dashboard Cards */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {/* Gestión de Empresas */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            whileHover={{ scale: 1.05, y: -8 }}
            className="bg-white rounded-3xl p-8 shadow-xl border-4 border-blue-200"
          >
            <div className="text-center">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 15 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex justify-center mb-6"
              >
                <div className="p-4 bg-blue-500 rounded-2xl shadow-lg">
                  <FaBuilding className="h-10 w-10 text-white" />
                </div>
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                <FaBuilding className="inline mr-2" />
                Gestión de Empresas
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                Crea y administra empresas en la plataforma
              </p>
              <Link href="/admin/empresas">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-200 rounded-2xl shadow-lg"
                >
                  <FaBuilding className="inline mr-2" />
                  Gestionar Empresas
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Gestión de Empleados */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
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
                Gestión de Empleados
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                Crea y administra empleados de todas las empresas
              </p>
              <Link href="/admin/empleados">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-green-500 hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-200 rounded-2xl shadow-lg"
                >
                  <FaUsers className="inline mr-2" />
                  Gestionar Empleados
                </motion.button>
              </Link>
            </div>
          </motion.div>

          {/* Reportes */}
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
                Reportes
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                Ver estadísticas y reportes del sistema
              </p>
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-full px-6 py-4 text-lg font-bold text-white bg-purple-500 hover:bg-purple-600 focus:outline-none focus:ring-4 focus:ring-purple-200 rounded-2xl shadow-lg"
              >
                <FaChartBar className="inline mr-2" />
                Ver Reportes
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        {/* Estadísticas Rápidas */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.3 }}
          className="bg-white rounded-3xl p-8 shadow-xl border-4 border-orange-200"
        >
          <div className="text-center">
            <h3 className="text-3xl font-bold text-gray-800 mb-6">
              <FaTrophy className="inline mr-2" />
              Estadísticas Rápidas
            </h3>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="text-center">
                    <div className="p-4 bg-gray-100 rounded-2xl inline-block mb-4">
                      <div className="h-8 w-8 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                    <div className="h-8 w-16 bg-gray-300 rounded mx-auto mb-2 animate-pulse"></div>
                    <div className="h-4 w-24 bg-gray-200 rounded mx-auto animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : stats ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-blue-100 rounded-2xl inline-block mb-4">
                    <FaBuilding className="h-8 w-8 text-blue-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{stats.totalEmpresas}</h4>
                  <p className="text-gray-600">Empresas Activas</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-green-100 rounded-2xl inline-block mb-4">
                    <FaUsers className="h-8 w-8 text-green-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{stats.totalEmpleados}</h4>
                  <p className="text-gray-600">Empleados Registrados</p>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center"
                >
                  <div className="p-4 bg-purple-100 rounded-2xl inline-block mb-4">
                    <FaTrophy className="h-8 w-8 text-purple-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-800">{stats.tasaCompletacion}%</h4>
                  <p className="text-gray-600">Tasa de Completación</p>
                </motion.div>
              </div>
            ) : (
              <div className="text-center text-gray-500">
                <p>Error al cargar las estadísticas</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Estadísticas Detalladas */}
        {stats && (
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.5 }}
            className="bg-white rounded-3xl p-8 shadow-xl border-4 border-indigo-200"
          >
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-gray-800 mb-2">
                <FaChartBar className="inline mr-2" />
                Estadísticas Detalladas
              </h3>
              <p className="text-gray-600">Métricas adicionales del sistema</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="text-center p-6 bg-blue-50 rounded-2xl"
              >
                <div className="p-3 bg-blue-100 rounded-xl inline-block mb-4">
                  <FaBookOpen className="h-6 w-6 text-blue-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-800">{stats.totalCursos}</h4>
                <p className="text-gray-600 text-sm">Total Cursos</p>
                <p className="text-xs text-blue-600 mt-1">{stats.cursosActivos} activos</p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="text-center p-6 bg-green-50 rounded-2xl"
              >
                <div className="p-3 bg-green-100 rounded-xl inline-block mb-4">
                  <FaGraduationCap className="h-6 w-6 text-green-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-800">{stats.totalInscripciones}</h4>
                <p className="text-gray-600 text-sm">Total Inscripciones</p>
                <p className="text-xs text-green-600 mt-1">{stats.inscripcionesCompletadas} completadas</p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="text-center p-6 bg-purple-50 rounded-2xl"
              >
                <div className="p-3 bg-purple-100 rounded-xl inline-block mb-4">
                  <FaUsers className="h-6 w-6 text-purple-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-800">{stats.empleadosActivos}</h4>
                <p className="text-gray-600 text-sm">Empleados Activos</p>
                <p className="text-xs text-purple-600 mt-1">Últimos 30 días</p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="text-center p-6 bg-orange-50 rounded-2xl"
              >
                <div className="p-3 bg-orange-100 rounded-xl inline-block mb-4">
                  <FaBuilding className="h-6 w-6 text-orange-600" />
                </div>
                <h4 className="text-xl font-bold text-gray-800">{stats.promedioEmpleadosPorEmpresa}</h4>
                <p className="text-gray-600 text-sm">Promedio por Empresa</p>
                <p className="text-xs text-orange-600 mt-1">Empleados por empresa</p>
              </motion.div>
            </div>

            {/* Crecimiento reciente */}
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
              <h4 className="text-xl font-bold text-gray-800 mb-4 text-center">Crecimiento del Mes</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <FaBuilding className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-lg font-semibold text-gray-700">Nuevas Empresas</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">+{stats.empresasNuevas}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <FaUsers className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-lg font-semibold text-gray-700">Nuevos Empleados</span>
                  </div>
                  <p className="text-2xl font-bold text-green-600">+{stats.empleadosNuevos}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  )
}