'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Sidebar from '../Sidebar'
import { motion } from 'framer-motion'

interface EmpresaLayoutProps {
  children: React.ReactNode
}

export default function EmpresaLayout({ children }: EmpresaLayoutProps) {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return // Still loading

    if (!session) {
      router.push('/login')
      return
    }

    if (session.user?.role !== 'EMPRESA') {
      router.push('/unauthorized')
      return
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    )
  }

  if (!session || session.user?.role !== 'EMPRESA') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <Sidebar userRole="EMPRESA" />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Page Content */}
        <motion.main 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 p-6 max-h-screen overflow-y-auto"
        >
          {children}
        </motion.main>
      </div>
    </div>
  )
}
