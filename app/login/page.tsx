'use client'

import { useState } from 'react'
import { signIn, getSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { FaTimes } from 'react-icons/fa'
import { motion } from 'framer-motion'
import { useToast } from '@/lib/use-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    const loadingToast = toast.loading('Iniciando sesión...', 'Verificando credenciales')

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        toast.dismiss(loadingToast)
        toast.error('Error de autenticación', 'Credenciales inválidas')
        setError('Credenciales inválidas')
        setIsLoading(false)
        return
      }

      // Obtener la sesión para determinar la redirección
      const session = await getSession()
      
      toast.dismiss(loadingToast)
      toast.success('Sesión iniciada', `Bienvenido, ${session?.user?.name}`)
      
      if (session?.user?.role === 'ADMIN') {
        router.push('/admin')
      } else if (session?.user?.role === 'EMPRESA') {
        router.push('/empresa')
      } else if (session?.user?.role === 'EMPLEADO') {
        router.push('/empleado')
      } else {
        router.push('/')
      }
    } catch (error) {
      toast.dismiss(loadingToast)
      toast.error('Error de conexión', 'No se pudo conectar con el servidor')
      setError('Error al iniciar sesión')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1A2B34] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6">
        <button className="text-gray-300 hover:text-white transition-colors">
          <FaTimes className="h-6 w-6" />
        </button>
        <button className="px-4 py-2 border border-blue-400 text-blue-400 rounded-lg hover:bg-blue-400 hover:text-white transition-colors">
          REGÍSTRATE
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          {/* Title */}
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            Ingresar
          </h1>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-4 bg-[#2D3E4A] text-white placeholder-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Correo o usuario"
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-4 bg-[#2D3E4A] text-white placeholder-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Contraseña"
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-300 hover:text-white text-sm"
              >
                ¿SE TE OLVIDÓ?
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-center">
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Iniciando sesión...' : 'INGRESAR'}
            </button>

          </form>

          {/* Footer Text */}
          <div className="mt-8 text-center space-y-4">
            <p className="text-gray-400 text-sm">
              Al registrarte en la plataforma para adultos mayores de 50, aceptas nuestros{' '}
              <a href="#" className="text-blue-400 hover:underline">Términos</a> y{' '}
              <a href="#" className="text-blue-400 hover:underline">Política de privacidad</a>.
            </p>
            <p className="text-gray-400 text-sm">
              Esta página está protegida por reCAPTCHA Enterprise. Aplican tanto la{' '}
              <a href="#" className="text-blue-400 hover:underline">política de privacidad</a> como los{' '}
              <a href="#" className="text-blue-400 hover:underline">términos del servicio de Google</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
