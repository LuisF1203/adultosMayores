'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { FaUser, FaSignOutAlt, FaChartBar, FaBuilding, FaUserTie, FaGraduationCap, FaRocket, FaTrophy, FaStar, FaCheckCircle } from 'react-icons/fa'
import { motion } from 'framer-motion'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === 'loading') {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen flex items-center justify-center bg-green-50"
      >
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="text-2xl font-bold text-green-600"
        >
          <FaGraduationCap className="inline mr-2" />
          Cargando...
        </motion.div>
      </motion.div>
    )
  }

  if (!session) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen flex items-center justify-center bg-green-50"
      >
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-2xl font-bold text-green-600"
        >
          <FaRocket className="inline mr-2" />
          Redirigiendo...
        </motion.div>
      </motion.div>
    )
  }

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  const getDashboardUrl = () => {
    switch (session.user.role) {
      case 'ADMIN':
        return '/admin'
      case 'EMPRESA':
        return '/empresa'
      case 'EMPLEADO':
        return '/empleado'
      default:
        return '/'
    }
  }

  const getRoleInfo = () => {
    switch (session.user.role) {
      case 'ADMIN':
        return {
          title: 'Administrador',
          description: 'Gestiona toda la plataforma',
          color: 'red',
          bgColor: 'bg-red-500',
          textColor: 'text-red-600',
          icon: FaChartBar
        }
      case 'EMPRESA':
        return {
          title: 'Empresa',
          description: 'Gestiona tus empleados',
          color: 'blue',
          bgColor: 'bg-blue-500',
          textColor: 'text-blue-600',
          icon: FaBuilding
        }
      case 'EMPLEADO':
        return {
          title: 'Empleado',
          description: 'Aprende y progresa',
          color: 'green',
          bgColor: 'bg-green-500',
          textColor: 'text-green-600',
          icon: FaUserTie
        }
      default:
        return {
          title: 'Usuario',
          description: 'Bienvenido',
          color: 'gray',
          bgColor: 'bg-gray-500',
          textColor: 'text-gray-600',
          icon: FaUser
        }
    }
  }

  const roleInfo = getRoleInfo()
  const IconComponent = roleInfo.icon

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-green-50 py-12 px-4 sm:px-6 lg:px-8"
    >
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header Principal */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center mb-12"
        >
          <motion.div 
            className="flex justify-center mb-6"
            whileHover={{ scale: 1.1, rotate: 10 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className={`p-6 ${roleInfo.bgColor} rounded-3xl shadow-xl`}>
              <IconComponent className="h-16 w-16 text-white" />
            </div>
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-5xl font-bold text-gray-800 mb-4"
          >
            <FaUser className="inline mr-3" />
            ¡Hola, {session.user.name}!
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="text-xl text-gray-600 mb-2"
          >
            <FaUser className="inline mr-2" />
            {session.user.email}
          </motion.p>
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
            className="inline-block"
          >
            <span className={`px-6 py-3 ${roleInfo.textColor.replace('text-', 'bg-').replace('-600', '-100')} ${roleInfo.textColor} text-lg font-bold rounded-2xl`}>
              {roleInfo.title}
            </span>
          </motion.div>
        </motion.div>

        {/* Tarjetas de Acción */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8"
        >
          {/* Ir al Dashboard */}
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="bg-white rounded-3xl p-8 shadow-xl border-4 border-green-200 cursor-pointer"
            onClick={() => router.push(getDashboardUrl())}
          >
            <div className="text-center">
              <motion.div 
                whileHover={{ rotate: 15 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex justify-center mb-4"
              >
                <div className="p-4 bg-green-500 rounded-2xl">
                  <FaChartBar className="h-8 w-8 text-white" />
                </div>
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                <FaRocket className="inline mr-2" />
                Ir al Dashboard
              </h3>
              <p className="text-gray-600 text-lg">
                Accede a tu panel personalizado
              </p>
            </div>
          </motion.div>

          {/* Cerrar Sesión */}
          <motion.div
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="bg-white rounded-3xl p-8 shadow-xl border-4 border-red-200 cursor-pointer"
            onClick={handleSignOut}
          >
            <div className="text-center">
              <motion.div 
                whileHover={{ rotate: 15 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="flex justify-center mb-4"
              >
                <div className="p-4 bg-red-500 rounded-2xl">
                  <FaSignOutAlt className="h-8 w-8 text-white" />
                </div>
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                <FaSignOutAlt className="inline mr-2" />
                Cerrar Sesión
              </h3>
              <p className="text-gray-600 text-lg">
                Salir de la plataforma
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Información Adicional */}
        <motion.div 
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.4 }}
          className="bg-white rounded-3xl p-8 shadow-xl border-4 border-blue-200"
        >
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              <FaTrophy className="inline mr-2" />
              ¡Comienza tu aventura de aprendizaje!
            </h3>
            <p className="text-lg text-gray-600 mb-6">
              {roleInfo.description}
            </p>
            <div className="flex justify-center space-x-4">
              <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full font-semibold">
                <FaStar className="inline mr-1" />
                Divertido
              </span>
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold">
                <FaGraduationCap className="inline mr-1" />
                Educativo
              </span>
              <span className="px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-semibold">
                <FaRocket className="inline mr-1" />
                Efectivo
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}