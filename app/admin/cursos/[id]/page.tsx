'use client'

import { useState, useEffect, use } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaArrowLeft,
  FaEdit,
  FaClock,
  FaGraduationCap,
  FaUsers,
  FaCalendar,
  FaQuestion,
  FaCheck,
  FaTimes,
  FaImage
} from 'react-icons/fa'
import AdminLayout from '@/components/layouts/AdminLayout'

interface Pregunta {
  id: string
  pregunta: string
  imagen: string | null
  orden: number
  respuestas: Respuesta[]
}

interface Respuesta {
  id: string
  texto: string
  esCorrecta: boolean
  orden: number
}

interface Curso {
  id: string
  titulo: string
  descripcion: string
  contenido: string | null
  duracion: number
  nivel: string
  activo: boolean
  createdAt: string
  updatedAt: string
  creador: {
    name: string
    email: string
  }
  inscripciones: Array<{
    id: string
    empleado: {
      user: {
        name: string
        email: string
      }
    }
  }>
  preguntas: Pregunta[]
}

export default function VerCursoPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [curso, setCurso] = useState<Curso | null>(null)
  const [loading, setLoading] = useState(true)
  const resolvedParams = use(params)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'ADMIN') {
      router.push('/unauthorized')
      return
    }
    fetchCurso()
  }, [session, status, router, resolvedParams.id])

  const fetchCurso = async () => {
    try {
      const response = await fetch(`/api/cursos/${resolvedParams.id}`)
      if (response.ok) {
        const data = await response.json()
        setCurso(data)
      } else {
        console.error('Error al cargar el curso')
      }
    } catch (error) {
      console.error('Error al cargar el curso:', error)
    } finally {
      setLoading(false)
    }
  }

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'Básico': return 'bg-green-100 text-green-800'
      case 'Intermedio': return 'bg-yellow-100 text-yellow-800'
      case 'Avanzado': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!curso) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Curso no encontrado</h2>
            <p className="text-gray-600 mb-6">El curso que buscas no existe o no tienes permisos para verlo.</p>
            <button
              onClick={() => router.push('/admin/cursos')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Volver a Cursos
            </button>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FaArrowLeft className="text-lg" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{curso.titulo}</h1>
              <p className="mt-2 text-gray-600">Detalles del curso</p>
            </div>
          </div>
          <button
            onClick={() => router.push(`/admin/cursos/${resolvedParams.id}/edit`)}
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <FaEdit className="text-lg" />
            <span>Editar Curso</span>
          </button>
        </div>

        {/* Información básica */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Información del Curso</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <p className="text-gray-900 font-medium">{curso.titulo}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nivel</label>
                <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${getNivelColor(curso.nivel)}`}>
                  {curso.nivel}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duración</label>
                <div className="flex items-center space-x-2">
                  <FaClock className="text-gray-400" />
                  <span className="text-gray-900">{curso.duracion} minutos</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${
                  curso.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {curso.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Creado por</label>
                <p className="text-gray-900">{curso.creador.name}</p>
                <p className="text-sm text-gray-500">{curso.creador.email}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de creación</label>
                <div className="flex items-center space-x-2">
                  <FaCalendar className="text-gray-400" />
                  <span className="text-gray-900">{new Date(curso.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inscripciones</label>
                <div className="flex items-center space-x-2">
                  <FaUsers className="text-gray-400" />
                  <span className="text-gray-900">{curso.inscripciones.length}</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preguntas</label>
                <div className="flex items-center space-x-2">
                  <FaQuestion className="text-gray-400" />
                  <span className="text-gray-900">{curso.preguntas?.length || 0}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
            <p className="text-gray-900">{curso.descripcion}</p>
          </div>

          {curso.contenido && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Contenido del Curso</label>
              <div className="prose max-w-none">
                <div 
                  className="text-gray-900 whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: curso.contenido }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Preguntas del curso */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Preguntas del Curso ({curso.preguntas?.length || 0})</h2>
          
          {(!curso.preguntas || curso.preguntas.length === 0) ? (
            <div className="text-center py-12">
              <FaQuestion className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay preguntas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Este curso no tiene preguntas asociadas
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {(curso.preguntas || []).map((pregunta, index) => (
                <motion.div
                  key={pregunta.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="border border-gray-200 rounded-lg p-6"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                      Pregunta {pregunta.orden}
                    </span>
                    <span className="text-sm text-gray-500">
                      {pregunta.respuestas.filter(r => r.esCorrecta).length} respuesta(s) correcta(s)
                    </span>
                  </div>
                  
                  <h4 className="text-lg font-medium text-gray-900 mb-4">{pregunta.pregunta}</h4>
                  
                  {pregunta.imagen && (
                    <div className="mb-4">
                      <img 
                        src={pregunta.imagen} 
                        alt="Imagen de la pregunta" 
                        className="max-w-md h-auto rounded-lg border border-gray-200"
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium text-gray-700">Respuestas:</h5>
                    {pregunta.respuestas
                      .sort((a, b) => a.orden - b.orden)
                      .map((respuesta) => (
                        <div
                          key={respuesta.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg border ${
                            respuesta.esCorrecta 
                              ? 'bg-green-50 border-green-200' 
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          {respuesta.esCorrecta ? (
                            <FaCheck className="text-green-600" />
                          ) : (
                            <FaTimes className="text-gray-400" />
                          )}
                          <span className={`flex-1 ${
                            respuesta.esCorrecta ? 'text-green-900 font-medium' : 'text-gray-700'
                          }`}>
                            {respuesta.texto}
                          </span>
                        </div>
                      ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Inscripciones */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Inscripciones ({curso.inscripciones.length})</h2>
          
          {curso.inscripciones.length === 0 ? (
            <div className="text-center py-12">
              <FaUsers className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No hay inscripciones</h3>
              <p className="mt-1 text-sm text-gray-500">
                Aún no hay empleados inscritos en este curso
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {curso.inscripciones.map((inscripcion) => (
                <div key={inscripcion.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{inscripcion.empleado.user.name}</p>
                    <p className="text-sm text-gray-500">{inscripcion.empleado.user.email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
