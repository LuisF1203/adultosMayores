'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import EmpleadoLayout from '@/components/layouts/EmpleadoLayout'
import { FaBookOpen, FaChartBar, FaCertificate, FaUserTie, FaTrophy, FaStar, FaRocket, FaFire, FaUser, FaGraduationCap, FaClock } from 'react-icons/fa'
import { motion } from 'framer-motion'
import { toast } from 'sonner'

interface RachaData {
  rachaActual: number
  mejorRacha: number
  actividadHoy: {
    preguntasRespondidas: number
    minutosEstudio: number
    cursosTocados: number
  } | null
  ultimos7Dias: Array<{
    fecha: string
    dia: string
    activo: boolean
    preguntasRespondidas: number
    minutosEstudio: number
  }>
  mensajeRacha: string
}

export default function EmpleadoPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [racha, setRacha] = useState<RachaData | null>(null)
  const [progreso, setProgreso] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPLEADO') {
      router.push('/unauthorized')
      return
    }
    fetchRacha()
    fetchProgreso()
  }, [session, status, router])

  const fetchRacha = async () => {
    try {
      const response = await fetch('/api/empleado/racha')
      if (response.ok) {
        const data = await response.json()
        setRacha(data)
      } else {
        toast.error('Error al cargar la información de racha')
      }
    } catch (error) {
      toast.error('Error al cargar la información de racha')
    } finally {
      setLoading(false)
    }
  }

  const fetchProgreso = async () => {
    try {
      const response = await fetch('/api/empleado/progreso')
      if (response.ok) {
        const data = await response.json()
        setProgreso(data)
      } else {
        toast.error('Error al cargar la información de progreso')
      }
    } catch (error) {
      toast.error('Error al cargar la información de progreso')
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
    <EmpleadoLayout>
      <div className="space-y-8">
        {/* Header con racha */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-blue-600 rounded-3xl shadow-xl p-8 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">¡Bienvenido de vuelta!</h1>
              <p className="text-blue-100 text-lg">{racha?.mensajeRacha || "¡Comienza tu aprendizaje hoy!"}</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{racha?.rachaActual || 0}</div>
              <div className="text-blue-100">días de racha</div>
            </div>
          </div>
        </motion.div>

        {/* Estadísticas de hoy */}
        {racha?.actividadHoy && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-xl">
                  <FaStar className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Preguntas Hoy</p>
                  <p className="text-2xl font-bold text-gray-900">{racha.actividadHoy.preguntasRespondidas}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <FaClock className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Minutos Estudiados</p>
                  <p className="text-2xl font-bold text-gray-900">{racha.actividadHoy.minutosEstudio}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <FaBookOpen className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Cursos Tocados</p>
                  <p className="text-2xl font-bold text-gray-900">{racha.actividadHoy.cursosTocados}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Gráfico de actividad de los últimos 7 días */}
        {racha?.ultimos7Dias && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad de los últimos 7 días</h3>
            <div className="flex items-end space-x-2 h-32">
              {racha.ultimos7Dias.map((dia, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-300 ${
                      dia.activo ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                    style={{ height: `${Math.max((dia.preguntasRespondidas / 10) * 100, 10)}%` }}
                  ></div>
                  <div className="text-xs text-gray-600 mt-2">{dia.dia}</div>
                  <div className="text-xs text-gray-500">{dia.preguntasRespondidas}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {/* Cursos Disponibles */}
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
                    <FaBookOpen className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaBookOpen className="inline mr-2" />
                  Mis Cursos
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Explora los cursos disponibles para aprender
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  onClick={() => window.location.href = '/empleado/cursos'}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-200 rounded-2xl shadow-lg"
                >
                  <FaBookOpen className="inline mr-2" />
                  Ver Cursos
                </motion.button>
              </div>
            </motion.div>

            {/* Mi Progreso */}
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
                    <FaChartBar className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaChartBar className="inline mr-2" />
                  Mi Progreso
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Ve tu progreso y estadísticas de aprendizaje
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  onClick={() => window.location.href = '/empleado/cursos'}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200 rounded-2xl shadow-lg"
                >
                  <FaChartBar className="inline mr-2" />
                  Ver Progreso
                </motion.button>
              </div>
            </motion.div>

            {/* Certificaciones */}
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
                    <FaCertificate className="h-10 w-10 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  <FaCertificate className="inline mr-2" />
                  Certificados
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  Ve tus certificados obtenidos
                </p>
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="w-full px-6 py-4 text-lg font-bold text-white bg-purple-500 hover:bg-purple-600 focus:outline-none focus:ring-4 focus:ring-purple-200 rounded-2xl shadow-lg"
                >
                  <FaCertificate className="inline mr-2" />
                  Ver Certificados
                </motion.button>
              </div>
            </motion.div>
          </motion.div>

          {/* Estadísticas Personales */}
          {progreso && (
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.3 }}
              className="mt-12 bg-white rounded-3xl p-8 shadow-xl border-4 border-green-200"
            >
              <div className="text-center">
                <h3 className="text-3xl font-bold text-gray-800 mb-8">
                  <FaTrophy className="inline mr-2" />
                  Tu Progreso de Aprendizaje
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="p-4 bg-blue-100 rounded-2xl inline-block mb-4">
                      <FaBookOpen className="h-8 w-8 text-blue-600" />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-800">{progreso.estadisticas.cursosCompletados}</h4>
                    <p className="text-gray-600">Cursos Completados</p>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="p-4 bg-orange-100 rounded-2xl inline-block mb-4">
                      <FaFire className="h-8 w-8 text-orange-600" />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-800">{racha?.rachaActual || 0}</h4>
                    <p className="text-gray-600">Días de Racha</p>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="p-4 bg-purple-100 rounded-2xl inline-block mb-4">
                      <FaTrophy className="h-8 w-8 text-purple-600" />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-800">{progreso.estadisticas.respuestasCorrectas}</h4>
                    <p className="text-gray-600">Respuestas Correctas</p>
                  </motion.div>
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="p-4 bg-yellow-100 rounded-2xl inline-block mb-4">
                      <FaStar className="h-8 w-8 text-yellow-600" />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-800">{progreso.estadisticas.porcentajeRespuestasCorrectas}%</h4>
                    <p className="text-gray-600">Precisión</p>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Cursos Recomendados */}
          <motion.div 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.5 }}
            className="mt-12 bg-white rounded-3xl p-8 shadow-xl border-4 border-blue-200"
          >
            <div className="text-center">
              <h3 className="text-3xl font-bold text-gray-800 mb-8">
                <FaStar className="inline mr-2" />
                Cursos Recomendados para Ti
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="bg-green-50 rounded-2xl p-6 border-2 border-green-200"
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-green-500 rounded-xl mr-4">
                      <FaBookOpen className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">Excel Básico</h4>
                      <p className="text-gray-600">Aprende lo esencial de Excel</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-green-600 font-bold">Nivel: Principiante</span>
                    <span className="text-gray-500">2 horas</span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full px-4 py-3 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-colors"
                  >
                    <FaRocket className="inline mr-2" />
                    Comenzar Curso
                  </motion.button>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200"
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-blue-500 rounded-xl mr-4">
                      <FaBookOpen className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">Email Profesional</h4>
                      <p className="text-gray-600">Comunicación efectiva por email</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-blue-600 font-bold">Nivel: Intermedio</span>
                    <span className="text-gray-500">1.5 horas</span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full px-4 py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-600 transition-colors"
                  >
                    <FaRocket className="inline mr-2" />
                    Comenzar Curso
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </motion.div>
      </div>
    </EmpleadoLayout>
  )
}