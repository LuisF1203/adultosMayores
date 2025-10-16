'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaPlus, 
  FaTrash, 
  FaSave, 
  FaArrowLeft,
  FaImage,
  FaQuestion,
  FaCheck,
  FaTimes,
  FaUpload
} from 'react-icons/fa'
import { toast } from 'sonner'
import AdminLayout from '@/components/layouts/AdminLayout'

interface Pregunta {
  id: string
  pregunta: string
  imagen: string | null
  respuestas: Respuesta[]
}

interface Respuesta {
  id: string
  texto: string
  esCorrecta: boolean
}

export default function CrearCursoPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Datos del curso
  const [cursoData, setCursoData] = useState({
    titulo: '',
    descripcion: '',
    duracion: '',
    nivel: 'Básico'
  })
  
  // Preguntas del curso
  const [preguntas, setPreguntas] = useState<Pregunta[]>([])
  const [preguntaActual, setPreguntaActual] = useState<Pregunta | null>(null)
  const [mostrarFormularioPregunta, setMostrarFormularioPregunta] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'ADMIN') {
      router.push('/unauthorized')
      return
    }
  }, [session, status, router])

  const handleCursoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setCursoData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const agregarPregunta = () => {
    const nuevaPregunta: Pregunta = {
      id: `temp-${Date.now()}`,
      pregunta: '',
      imagen: null,
      respuestas: [
        { id: `resp-${Date.now()}-1`, texto: '', esCorrecta: false },
        { id: `resp-${Date.now()}-2`, texto: '', esCorrecta: false },
        { id: `resp-${Date.now()}-3`, texto: '', esCorrecta: false },
        { id: `resp-${Date.now()}-4`, texto: '', esCorrecta: false }
      ]
    }
    setPreguntaActual(nuevaPregunta)
    setMostrarFormularioPregunta(true)
  }

  const editarPregunta = (pregunta: Pregunta) => {
    setPreguntaActual(pregunta)
    setMostrarFormularioPregunta(true)
  }

  const eliminarPregunta = (id: string) => {
    setPreguntas(prev => prev.filter(p => p.id !== id))
  }

  const guardarPregunta = () => {
    if (!preguntaActual) return
    
    if (!preguntaActual.pregunta.trim()) {
      toast.error('La pregunta no puede estar vacía')
      return
    }
    
    if (preguntaActual.respuestas.filter(r => r.texto.trim()).length < 2) {
      toast.error('Debe haber al menos 2 respuestas')
      return
    }
    
    if (!preguntaActual.respuestas.some(r => r.esCorrecta)) {
      toast.error('Debe haber al menos una respuesta correcta')
      return
    }

    setPreguntas(prev => {
      const existe = prev.find(p => p.id === preguntaActual.id)
      if (existe) {
        return prev.map(p => p.id === preguntaActual.id ? preguntaActual : p)
      } else {
        return [...prev, preguntaActual]
      }
    })
    
    setPreguntaActual(null)
    setMostrarFormularioPregunta(false)
    toast.success('Pregunta guardada correctamente')
  }

  const actualizarPregunta = (campo: string, valor: any) => {
    if (!preguntaActual) return
    setPreguntaActual(prev => {
      if (!prev) return null
      return {
        ...prev,
        [campo]: valor
      }
    })
  }

  const actualizarRespuesta = (respuestaId: string, campo: string, valor: any) => {
    if (!preguntaActual) return
    setPreguntaActual(prev => {
      if (!prev) return null
      return {
        ...prev,
        respuestas: prev.respuestas.map(r => 
          r.id === respuestaId ? { ...r, [campo]: valor } : r
        )
      }
    })
  }

  const agregarRespuesta = () => {
    if (!preguntaActual) return
    const nuevaRespuesta: Respuesta = {
      id: `resp-${Date.now()}`,
      texto: '',
      esCorrecta: false
    }
    setPreguntaActual(prev => {
      if (!prev) return null
      return {
        ...prev,
        respuestas: [...prev.respuestas, nuevaRespuesta]
      }
    })
  }

  const eliminarRespuesta = (respuestaId: string) => {
    if (!preguntaActual) return
    if (preguntaActual.respuestas.length <= 2) {
      toast.error('Debe haber al menos 2 respuestas')
      return
    }
    setPreguntaActual(prev => {
      if (!prev) return null
      return {
        ...prev,
        respuestas: prev.respuestas.filter(r => r.id !== respuestaId)
      }
    })
  }

  const handleImageUpload = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        actualizarPregunta('imagen', data.imageUrl)
        toast.success('Imagen subida correctamente')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al subir la imagen')
      }
    } catch (error) {
      toast.error('Error al subir la imagen')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Crear el curso
      const cursoResponse = await fetch('/api/cursos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cursoData)
      })

      if (!cursoResponse.ok) {
        const error = await cursoResponse.json()
        throw new Error(error.error || 'Error al crear el curso')
      }

      const curso = await cursoResponse.json()

      // Crear las preguntas
      for (let i = 0; i < preguntas.length; i++) {
        const pregunta = preguntas[i]
        const preguntaResponse = await fetch('/api/cursos/preguntas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cursoId: curso.id,
            pregunta: pregunta.pregunta,
            imagen: pregunta.imagen,
            orden: i + 1,
            respuestas: pregunta.respuestas
          })
        })

        if (!preguntaResponse.ok) {
          throw new Error('Error al crear las preguntas')
        }
      }

      toast.success('Curso creado correctamente con todas las preguntas')
      router.push('/admin/cursos')
    } catch (error) {
      console.error('Error al crear curso:', error)
      toast.error(error instanceof Error ? error.message : 'Error al crear el curso')
    } finally {
      setIsSubmitting(false)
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
              <h1 className="text-3xl font-bold text-gray-900">Crear Nuevo Curso</h1>
              <p className="mt-2 text-gray-600">Crea un curso completo con preguntas y respuestas</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Información básica del curso */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Información del Curso</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-2">
                  Título del Curso *
                </label>
                <input
                  type="text"
                  id="titulo"
                  name="titulo"
                  value={cursoData.titulo}
                  onChange={handleCursoChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: Excel Básico para Adultos Mayores"
                />
              </div>

              <div>
                <label htmlFor="nivel" className="block text-sm font-medium text-gray-700 mb-2">
                  Nivel *
                </label>
                <select
                  id="nivel"
                  name="nivel"
                  value={cursoData.nivel}
                  onChange={handleCursoChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Básico">Básico</option>
                  <option value="Intermedio">Intermedio</option>
                  <option value="Avanzado">Avanzado</option>
                </select>
              </div>

              <div>
                <label htmlFor="duracion" className="block text-sm font-medium text-gray-700 mb-2">
                  Duración (minutos) *
                </label>
                <input
                  type="number"
                  id="duracion"
                  name="duracion"
                  value={cursoData.duracion}
                  onChange={handleCursoChange}
                  required
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="120"
                />
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-2">
                Descripción del Curso *
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={cursoData.descripcion}
                onChange={handleCursoChange}
                required
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe detalladamente el contenido del curso, lecciones, ejercicios, objetivos de aprendizaje, etc..."
              />
              <p className="text-sm text-gray-500 mt-1">
                Esta descripción aparecerá en el listado de cursos y ayudará a los empleados a entender qué aprenderán
              </p>
            </div>
          </div>

          {/* Preguntas del curso */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Preguntas del Curso</h2>
              <button
                type="button"
                onClick={agregarPregunta}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <FaPlus className="text-sm" />
                <span>Agregar Pregunta</span>
              </button>
            </div>

            {preguntas.length === 0 ? (
              <div className="text-center py-12">
                <FaQuestion className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No hay preguntas</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Agrega preguntas para crear un curso interactivo
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {preguntas.map((pregunta, index) => (
                  <motion.div
                    key={pregunta.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2 py-1 rounded">
                            Pregunta {index + 1}
                          </span>
                          <span className="text-sm text-gray-500">
                            {pregunta.respuestas.filter(r => r.esCorrecta).length} correcta(s)
                          </span>
                        </div>
                        <p className="text-gray-900 font-medium">{pregunta.pregunta}</p>
                        {pregunta.imagen && (
                          <div className="mt-2">
                            <img 
                              src={pregunta.imagen} 
                              alt="Imagen de la pregunta" 
                              className="h-20 w-20 object-cover rounded"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => editarPregunta(pregunta)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <FaQuestion className="text-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarPregunta(pregunta.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || preguntas.length === 0}
              className="px-6 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 rounded-lg transition-colors flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creando...</span>
                </>
              ) : (
                <>
                  <FaSave className="text-sm" />
                  <span>Crear Curso</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Modal de edición de pregunta */}
        {mostrarFormularioPregunta && preguntaActual && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Editar Pregunta</h3>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pregunta *
                  </label>
                  <textarea
                    value={preguntaActual.pregunta}
                    onChange={(e) => actualizarPregunta('pregunta', e.target.value)}
                    required
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Escribe tu pregunta aquí..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Imagen (opcional)
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleImageUpload(file)
                      }}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                    >
                      <FaUpload className="text-sm" />
                      <span>Subir Imagen</span>
                    </label>
                    {preguntaActual.imagen && (
                      <div className="flex items-center space-x-2">
                        <img 
                          src={preguntaActual.imagen} 
                          alt="Preview" 
                          className="h-16 w-16 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => actualizarPregunta('imagen', null)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                        >
                          <FaTimes className="text-sm" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Respuestas *
                    </label>
                    <button
                      type="button"
                      onClick={agregarRespuesta}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center space-x-1"
                    >
                      <FaPlus className="text-xs" />
                      <span>Agregar Respuesta</span>
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {preguntaActual.respuestas.map((respuesta, index) => (
                      <div key={respuesta.id} className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="correcta"
                          checked={respuesta.esCorrecta}
                          onChange={() => {
                            // Desmarcar todas las otras respuestas
                            actualizarRespuesta(respuesta.id, 'esCorrecta', true)
                            preguntaActual.respuestas.forEach(r => {
                              if (r.id !== respuesta.id) {
                                actualizarRespuesta(r.id, 'esCorrecta', false)
                              }
                            })
                          }}
                          className="text-green-600 focus:ring-green-500"
                        />
                        <input
                          type="text"
                          value={respuesta.texto}
                          onChange={(e) => actualizarRespuesta(respuesta.id, 'texto', e.target.value)}
                          placeholder={`Respuesta ${index + 1}`}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        {preguntaActual.respuestas.length > 2 && (
                          <button
                            type="button"
                            onClick={() => eliminarRespuesta(respuesta.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <FaTrash className="text-sm" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setPreguntaActual(null)
                      setMostrarFormularioPregunta(false)
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={guardarPregunta}
                    className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <FaCheck className="text-sm" />
                    <span>Guardar Pregunta</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
