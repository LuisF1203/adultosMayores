'use client'

import AdminLayout from '@/components/layouts/AdminLayout'
import { FaUsers, FaPlus, FaEdit, FaTrash, FaArrowLeft, FaBuilding } from 'react-icons/fa'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useToast } from '@/lib/use-toast'

interface Empleado {
  id: string
  user: {
    email: string
    name: string
  }
  empresa: {
    id: string
    nombre: string
  }
}

interface EmpresaOption {
  id: string
  nombre: string
}

export default function EmpleadosPage() {
  const [empleados, setEmpleados] = useState<Empleado[]>([])
  const [empresas, setEmpresas] = useState<EmpresaOption[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    empresaId: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const toast = useToast()

  // Cargar datos al montar el componente
  useEffect(() => {
    fetchEmpleados()
    fetchEmpresas()
  }, [])

  const fetchEmpleados = async () => {
    try {
      const response = await fetch('/api/empleados')
      if (response.ok) {
        const data = await response.json()
        setEmpleados(data)
      } else {
        toast.error('Error al cargar empleados', 'No se pudieron obtener los empleados del servidor')
      }
    } catch (error) {
      console.error('Error al cargar empleados:', error)
      toast.error('Error de conexión', 'No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const fetchEmpresas = async () => {
    try {
      const response = await fetch('/api/empresas/options')
      if (response.ok) {
        const data = await response.json()
        setEmpresas(data)
      } else {
        toast.error('Error al cargar empresas', 'No se pudieron obtener las empresas para el selector')
      }
    } catch (error) {
      console.error('Error al cargar empresas:', error)
      toast.error('Error de conexión', 'No se pudo conectar con el servidor')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    
    const loadingToast = toast.loading('Creando empleado...', 'Procesando la información')
    
    try {
      const response = await fetch('/api/empleados', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const nuevoEmpleado = await response.json()
        setEmpleados([nuevoEmpleado, ...empleados])
        setShowForm(false)
        setFormData({ name: '', email: '', password: '', empresaId: '' })
        toast.dismiss(loadingToast)
        toast.success('Empleado creado', `El empleado "${nuevoEmpleado.user.name}" ha sido creado exitosamente`)
      } else {
        const error = await response.json()
        toast.dismiss(loadingToast)
        toast.error('Error al crear empleado', error.error || 'No se pudo crear el empleado')
      }
    } catch (error) {
      console.error('Error al crear empleado:', error)
      toast.dismiss(loadingToast)
      toast.error('Error de conexión', 'No se pudo conectar con el servidor')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    const empleado = empleados.find(e => e.id === id)
    if (!empleado) return

    if (!confirm(`¿Estás seguro de que quieres eliminar al empleado "${empleado.user.name}"?`)) {
      return
    }

    const loadingToast = toast.loading('Eliminando empleado...', 'Procesando la eliminación')
    
    try {
      const response = await fetch(`/api/empleados/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setEmpleados(empleados.filter(empleado => empleado.id !== id))
        toast.dismiss(loadingToast)
        toast.success('Empleado eliminado', `El empleado "${empleado.user.name}" ha sido eliminado exitosamente`)
      } else {
        const error = await response.json()
        toast.dismiss(loadingToast)
        toast.error('Error al eliminar empleado', error.error || 'No se pudo eliminar el empleado')
      }
    } catch (error) {
      console.error('Error al eliminar empleado:', error)
      toast.dismiss(loadingToast)
      toast.error('Error de conexión', 'No se pudo conectar con el servidor')
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link 
              href="/admin"
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                <FaUsers className="mr-3 text-green-500" />
                Gestión de Empleados
              </h1>
              <p className="text-gray-600 mt-1">Administra los empleados de todas las empresas</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-lg"
          >
            <FaPlus className="h-4 w-4" />
            <span>Nuevo Empleado</span>
          </motion.button>
        </div>

        {/* Formulario de Creación */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">Crear Nuevo Empleado</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Empleado
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Empresa
                  </label>
                  <select
                    value={formData.empresaId}
                    onChange={(e) => setFormData({ ...formData, empresaId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    required
                  >
                    <option value="">Seleccionar empresa</option>
                    {empresas.map(empresa => (
                      <option key={empresa.id} value={empresa.id}>
                        {empresa.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Creando...' : 'Crear Empleado'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Lista de Empleados */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Empleados Registrados</h3>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Empleado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Empresa
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {empleados.map((empleado, index) => (
                  <motion.tr
                    key={empleado.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg mr-3">
                          <FaUsers className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{empleado.user.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{empleado.user.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FaBuilding className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">{empleado.empresa.nombre}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900 p-1">
                          <FaEdit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(empleado.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          <FaTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
