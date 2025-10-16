'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import { 
  FaHome, 
  FaBuilding, 
  FaUsers, 
  FaChartBar, 
  FaSignOutAlt, 
  FaUser,
  FaCog,
  FaBell,
  FaQuestionCircle,
  FaCrown,
  FaTrophy,
  FaBookOpen,
  FaUserTie
} from 'react-icons/fa'
import { motion } from 'framer-motion'

interface SidebarProps {
  userRole: 'ADMIN' | 'EMPRESA' | 'EMPLEADO'
}

export default function Sidebar({ userRole }: SidebarProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  const getMenuItems = () => {
    const baseItems = [
      { 
        name: 'Inicio', 
        icon: FaHome, 
        path: userRole === 'ADMIN' ? '/admin' : userRole === 'EMPRESA' ? '/empresa' : '/empleado',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500'
      }
    ]

    if (userRole === 'ADMIN') {
      return [
        ...baseItems,
        { name: 'Empresas', icon: FaBuilding, path: '/admin/empresas', color: 'text-green-400', bgColor: 'bg-green-500' },
        { name: 'Empleados', icon: FaUsers, path: '/admin/empleados', color: 'text-purple-400', bgColor: 'bg-purple-500' },
        { name: 'Cursos', icon: FaBookOpen, path: '/admin/cursos', color: 'text-indigo-400', bgColor: 'bg-indigo-500' },
        { name: 'Reportes', icon: FaChartBar, path: '/admin/reportes', color: 'text-orange-400', bgColor: 'bg-orange-500' },
        { name: 'Configuración', icon: FaCog, path: '/admin/configuracion', color: 'text-gray-400', bgColor: 'bg-gray-500' }
      ]
    }

    if (userRole === 'EMPRESA') {
      return [
        ...baseItems,
        { name: 'Mi Empresa', icon: FaBuilding, path: '/empresa/perfil', color: 'text-green-400', bgColor: 'bg-green-500' },
        { name: 'Empleados', icon: FaUsers, path: '/empresa/empleados', color: 'text-purple-400', bgColor: 'bg-purple-500' },
        { name: 'Cursos', icon: FaBookOpen, path: '/empresa/cursos', color: 'text-indigo-400', bgColor: 'bg-indigo-500' },
        { name: 'Reportes', icon: FaChartBar, path: '/empresa/reportes', color: 'text-orange-400', bgColor: 'bg-orange-500' }
      ]
    }

    if (userRole === 'EMPLEADO') {
      return [
        ...baseItems,
        { name: 'Mi Perfil', icon: FaUser, path: '/empleado/perfil', color: 'text-green-400', bgColor: 'bg-green-500' },
        { name: 'Cursos', icon: FaBookOpen, path: '/empleado/cursos', color: 'text-purple-400', bgColor: 'bg-purple-500' },
        { name: 'Progreso', icon: FaTrophy, path: '/empleado/progreso', color: 'text-orange-400', bgColor: 'bg-orange-500' }
      ]
    }

    return baseItems
  }

  const menuItems = getMenuItems()

  return (
    <motion.div 
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-1/4 max-w-80 min-w-64 bg-[#1A2B34] h-screen flex flex-col shadow-2xl"
    >
      {/* Logo/Header */}
      <div className="p-4 sm:p-6 border-b border-gray-700">
        <div className="flex items-center">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-xl flex items-center justify-center mr-3 sm:mr-4 shadow-lg">
            <span className="text-white font-bold text-lg sm:text-xl">AM</span>
          </div>
          <div>
            <h2 className="text-white font-bold text-lg sm:text-xl">Adultos Mayores</h2>
            <p className="text-gray-400 text-xs sm:text-sm font-medium">Plataforma 50+</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-3 sm:p-4 border-b border-gray-700">
        <div className="flex items-center">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-600 rounded-full flex items-center justify-center mr-3 sm:mr-4 shadow-lg">
            {userRole === 'ADMIN' ? <FaCrown className="text-yellow-400 text-base sm:text-lg" /> :
             userRole === 'EMPRESA' ? <FaBuilding className="text-green-400 text-base sm:text-lg" /> :
             <FaUserTie className="text-purple-400 text-base sm:text-lg" />}
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm sm:text-base">{session?.user?.name}</p>
            <p className="text-gray-400 text-xs sm:text-sm font-medium capitalize">
              {userRole === 'ADMIN' ? 'Administrador' : 
               userRole === 'EMPRESA' ? 'Empresa' : 'Empleado'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-3 sm:p-4">
        <ul className="space-y-2">
          {menuItems.map((item, index) => {
            const isActive = pathname === item.path
            const Icon = item.icon
            
            return (
              <motion.li
                key={item.name}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <button
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center px-3 sm:px-4 py-3 rounded-xl transition-all duration-300 group ${
                    isActive 
                      ? `${item.bgColor} text-white shadow-lg transform scale-105` 
                      : 'text-gray-300 hover:bg-gray-700/50 hover:text-white hover:transform hover:scale-105'
                  }`}
                >
                  <div className={`p-1.5 sm:p-2 rounded-lg mr-3 sm:mr-4 transition-all duration-300 ${
                    isActive 
                      ? 'bg-white/20' 
                      : `${item.color} group-hover:bg-white/10`
                  }`}>
                    <Icon className={`text-base sm:text-lg ${isActive ? 'text-white' : item.color}`} />
                  </div>
                  <span className="font-semibold text-sm sm:text-base">{item.name}</span>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="ml-auto w-2 h-2 bg-white rounded-full"
                    />
                  )}
                </button>
              </motion.li>
            )
          })}
        </ul>
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 sm:p-4 border-t border-gray-700 space-y-2">
        <button className="w-full flex items-center px-3 sm:px-4 py-3 text-gray-300 hover:bg-gray-700/50 hover:text-white rounded-xl transition-all duration-300 group">
          <div className="p-1.5 sm:p-2 rounded-lg mr-3 sm:mr-4 text-gray-400 group-hover:bg-white/10 transition-all duration-300">
            <FaBell className="text-base sm:text-lg" />
          </div>
          <span className="font-semibold text-sm sm:text-base">Notificaciones</span>
        </button>
        
        <button className="w-full flex items-center px-3 sm:px-4 py-3 text-gray-300 hover:bg-gray-700/50 hover:text-white rounded-xl transition-all duration-300 group">
          <div className="p-1.5 sm:p-2 rounded-lg mr-3 sm:mr-4 text-gray-400 group-hover:bg-white/10 transition-all duration-300">
            <FaQuestionCircle className="text-base sm:text-lg" />
          </div>
          <span className="font-semibold text-sm sm:text-base">Ayuda</span>
        </button>
        
        <button
          onClick={handleSignOut}
          className="w-full flex items-center px-3 sm:px-4 py-3 text-red-400 hover:bg-red-500/20 hover:text-red-300 rounded-xl transition-all duration-300 group"
        >
          <div className="p-1.5 sm:p-2 rounded-lg mr-3 sm:mr-4 text-red-400 group-hover:bg-red-500/20 transition-all duration-300">
            <FaSignOutAlt className="text-base sm:text-lg" />
          </div>
          <span className="font-semibold text-sm sm:text-base">Cerrar Sesión</span>
        </button>
      </div>
    </motion.div>
  )
}
