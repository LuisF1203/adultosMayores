'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { use } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaTimes,
  FaBookOpen,
  FaClock,
  FaTrophy,
  FaStar,
  FaPlay,
  FaPause,
  FaImage,
  FaRedo
} from 'react-icons/fa'
import { toast } from 'sonner'
import EmpleadoLayout from '@/components/layouts/EmpleadoLayout'

interface Curso {
  id: string
  titulo: string
  descripcion: string
  duracion: number
  nivel: string
  activo: boolean
  createdAt: string
  preguntas: Pregunta[]
}

interface Pregunta {
  id: string
  pregunta: string
  tipo: string
  imagen?: string
  orden: number
  respuestas: Respuesta[]
}

interface Respuesta {
  id: string
  texto: string
  esCorrecta: boolean
}

interface Progreso {
  preguntaActual: number
  totalPreguntas: number
  respuestasCorrectas: number
  completado: boolean
}

export default function EmpleadoCursoPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const { data: session, status } = useSession()
  const router = useRouter()
  const [curso, setCurso] = useState<Curso | null>(null)
  const [loading, setLoading] = useState(true)
  const [progreso, setProgreso] = useState<Progreso>({
    preguntaActual: 0,
    totalPreguntas: 0,
    respuestasCorrectas: 0,
    completado: false
  })
  const [respuestaSeleccionada, setRespuestaSeleccionada] = useState<string | null>(null)
  const [mostrarFeedback, setMostrarFeedback] = useState(false)
  const [respuestaCorrecta, setRespuestaCorrecta] = useState(false)
  const [cursoCompletado, setCursoCompletado] = useState(false)
  const [imagenCargando, setImagenCargando] = useState(false)
  const [errorImagen, setErrorImagen] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.user.role !== 'EMPLEADO') {
      router.push('/unauthorized')
      return
    }
    fetchCurso()
  }, [session, status, router, resolvedParams.id])

  // Resetear estado de imagen cuando cambia la pregunta
  useEffect(() => {
    setImagenCargando(false)
    setErrorImagen(false)
  }, [progreso.preguntaActual])

  const fetchCurso = async () => {
    try {
      const response = await fetch(`/api/cursos/${resolvedParams.id}`)
      if (response.ok) {
        const data = await response.json()
        setCurso(data)
        setProgreso(prev => ({
          ...prev,
          totalPreguntas: data.preguntas?.length || 0
        }))
        
        // Obtener progreso del empleado
        await fetchProgreso()
      } else {
        toast.error('Error al cargar el curso')
        router.push('/empleado/cursos')
      }
    } catch (error) {
      toast.error('Error al cargar el curso')
      router.push('/empleado/cursos')
    } finally {
      setLoading(false)
    }
  }

  const fetchProgreso = async () => {
    try {
      const response = await fetch(`/api/empleado/cursos/${resolvedParams.id}/progreso`)
      if (response.ok) {
        const data = await response.json()
        setProgreso(prev => ({
          ...prev,
          preguntaActual: data.preguntaActual,
          respuestasCorrectas: data.respuestasCorrectas,
          completado: data.completado
        }))
        setCursoCompletado(data.completado)
      }
    } catch (error) {
      console.error('Error al cargar progreso:', error)
    }
  }

  const handleRespuesta = async (respuestaId: string) => {
    if (!curso || mostrarFeedback) return

    setRespuestaSeleccionada(respuestaId)
    const respuesta = curso.preguntas[progreso.preguntaActual].respuestas.find(r => r.id === respuestaId)
    const esCorrecta = respuesta?.esCorrecta || false
    
    setRespuestaCorrecta(esCorrecta)
    setMostrarFeedback(true)

    // Enviar respuesta al servidor
    try {
      const response = await fetch(`/api/empleado/cursos/${resolvedParams.id}/progreso`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preguntaId: curso.preguntas[progreso.preguntaActual].id,
          respuestaId,
          esCorrecta
        })
      })

      if (response.ok) {
        const result = await response.json()
        setProgreso(prev => ({
          ...prev,
          respuestasCorrectas: esCorrecta ? prev.respuestasCorrectas + 1 : prev.respuestasCorrectas,
          completado: result.completado
        }))
        
        if (result.completado) {
          setCursoCompletado(true)
          toast.success('¡Felicitaciones! Has completado el curso')
        }
      }
    } catch (error) {
      toast.error('Error al guardar la respuesta')
    }
  }

  const siguientePregunta = () => {
    if (progreso.preguntaActual < progreso.totalPreguntas - 1) {
      setProgreso(prev => ({
        ...prev,
        preguntaActual: prev.preguntaActual + 1
      }))
      setRespuestaSeleccionada(null)
      setMostrarFeedback(false)
      setRespuestaCorrecta(false)
      setErrorImagen(false)
    }
  }

  const preguntaAnterior = () => {
    if (progreso.preguntaActual > 0) {
      setProgreso(prev => ({
        ...prev,
        preguntaActual: prev.preguntaActual - 1
      }))
      setRespuestaSeleccionada(null)
      setMostrarFeedback(false)
      setRespuestaCorrecta(false)
      setErrorImagen(false)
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

  const getProgresoPorcentaje = () => {
    return progreso.totalPreguntas > 0 ? (progreso.preguntaActual / progreso.totalPreguntas) * 100 : 0
  }

  const reiniciarCurso = async () => {
    try {
      const response = await fetch(`/api/empleado/cursos/${resolvedParams.id}/progreso`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'restart'
        })
      })

      if (response.ok) {
        const result = await response.json()
        toast.success(result.message)
        
        // Resetear el estado local
        setProgreso({
          preguntaActual: 0,
          totalPreguntas: curso?.preguntas?.length || 0,
          respuestasCorrectas: 0,
          completado: false
        })
        setCursoCompletado(false)
        setRespuestaSeleccionada(null)
        setMostrarFeedback(false)
        setRespuestaCorrecta(false)
        setErrorImagen(false)
      } else {
        const error = await response.json()
        toast.error(error.error || 'Error al reiniciar el curso')
      }
    } catch (error) {
      toast.error('Error al reiniciar el curso')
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
      <EmpleadoLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Curso no encontrado</h2>
          <button
            onClick={() => router.push('/empleado/cursos')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Volver a Cursos
          </button>
        </div>
      </EmpleadoLayout>
    )
  }

  if (cursoCompletado) {
    return (
      <EmpleadoLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-2xl mx-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="flex justify-center mb-8"
            >
              <div className="p-6 bg-yellow-100 rounded-full">
                <FaTrophy className="h-16 w-16 text-yellow-600" />
              </div>
            </motion.div>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              ¡Felicitaciones!
            </h1>
            
            <p className="text-xl text-gray-600 mb-8">
              Has completado exitosamente el curso
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">{curso.titulo}</h2>
            <p className="text-gray-600 mb-8">{curso.descripcion}</p>
            
            <div className="bg-green-50 rounded-2xl p-6 mb-8">
              <div className="flex justify-center items-center space-x-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{progreso.respuestasCorrectas}</div>
                  <div className="text-sm text-gray-600">Respuestas Correctas</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{progreso.totalPreguntas}</div>
                  <div className="text-sm text-gray-600">Total Preguntas</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {Math.round((progreso.respuestasCorrectas / progreso.totalPreguntas) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Puntuación</div>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-4 justify-center">
              <button
                onClick={() => router.push('/empleado/cursos')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg transition-colors flex items-center space-x-2"
              >
                <FaBookOpen className="text-sm" />
                <span>Ver Más Cursos</span>
              </button>
              
              <button
                onClick={reiniciarCurso}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg transition-colors flex items-center space-x-2"
              >
                <FaRedo className="text-sm" />
                <span>Repetir Curso</span>
              </button>
            </div>
          </motion.div>
        </div>
      </EmpleadoLayout>
    )
  }

  const preguntaActual = curso.preguntas[progreso.preguntaActual]

  return (
    <EmpleadoLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Header del curso */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => router.push('/empleado/cursos')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <FaArrowLeft className="text-sm" />
                <span>Volver a Cursos</span>
              </button>
              
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getNivelColor(curso.nivel)}`}>
                  {curso.nivel}
                </span>
                <div className="flex items-center space-x-1 text-gray-500">
                  <FaClock className="text-sm" />
                  <span className="text-sm">{curso.duracion} min</span>
                </div>
              </div>
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{curso.titulo}</h1>
            <p className="text-gray-600 mb-4">{curso.descripcion}</p>
            
            {/* Barra de progreso */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Progreso del curso</span>
                <span>{progreso.preguntaActual + 1} de {progreso.totalPreguntas}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="bg-blue-500 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${getProgresoPorcentaje()}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={progreso.preguntaActual}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              {/* Número de pregunta */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <FaBookOpen className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">Pregunta {progreso.preguntaActual + 1}</h2>
                    <p className="text-sm text-gray-500">Selecciona la respuesta correcta</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-800">{progreso.respuestasCorrectas}</div>
                  <div className="text-xs text-gray-500">Correctas</div>
                </div>
              </div>

              {/* Pregunta */}
              <div className="mb-8">
                <h3 className="text-xl font-medium text-gray-900 leading-relaxed mb-4">
                  {preguntaActual.pregunta}
                </h3>
                
                {/* Imagen de la pregunta */}
                {preguntaActual.imagen && !errorImagen && (
                  <div className="flex justify-center mb-6">
                    <div className="relative max-w-full max-h-96 overflow-hidden rounded-xl shadow-lg bg-gray-100">
                      {imagenCargando && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        </div>
                      )}
                      <img
                        src={preguntaActual.imagen}
                        alt="Imagen de la pregunta"
                        className={`max-w-full h-auto object-contain transition-opacity duration-300 ${
                          imagenCargando ? 'opacity-0' : 'opacity-100'
                        }`}
                        onLoad={() => setImagenCargando(false)}
                        onError={() => {
                          setImagenCargando(false)
                          setErrorImagen(true)
                        }}
                        onLoadStart={() => setImagenCargando(true)}
                      />
                    </div>
                  </div>
                )}
                
                {/* Indicador de error de imagen */}
                {preguntaActual.imagen && errorImagen && (
                  <div className="flex justify-center mb-6">
                    <div className="flex items-center space-x-2 text-gray-400 bg-gray-100 rounded-xl px-4 py-3">
                      <FaImage className="text-lg" />
                      <span className="text-sm">Imagen no disponible</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Respuestas */}
              <div className="space-y-3 mb-8">
                {preguntaActual.respuestas.map((respuesta, index) => (
                  <motion.button
                    key={respuesta.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleRespuesta(respuesta.id)}
                    disabled={mostrarFeedback}
                    className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 ${
                      mostrarFeedback
                        ? respuesta.esCorrecta
                          ? 'border-green-500 bg-green-50 text-green-800'
                          : respuestaSeleccionada === respuesta.id
                          ? 'border-red-500 bg-red-50 text-red-800'
                          : 'border-gray-200 bg-gray-50 text-gray-500'
                        : respuestaSeleccionada === respuesta.id
                        ? 'border-blue-500 bg-blue-50 text-blue-800'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{respuesta.texto}</span>
                      {mostrarFeedback && respuestaSeleccionada === respuesta.id && (
                        <div className="flex items-center space-x-2">
                          {respuesta.esCorrecta ? (
                            <>
                              <FaCheck className="text-green-600" />
                              <span className="text-sm font-medium text-green-600">¡Correcto!</span>
                            </>
                          ) : (
                            <>
                              <FaTimes className="text-red-600" />
                              <span className="text-sm font-medium text-red-600">Incorrecto</span>
                            </>
                          )}
                        </div>
                      )}
                      {mostrarFeedback && respuesta.esCorrecta && respuestaSeleccionada !== respuesta.id && (
                        <FaCheck className="text-green-600" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Feedback */}
              {mostrarFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl mb-6 ${
                    respuestaCorrecta 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {respuestaCorrecta ? (
                      <>
                        <FaCheck className="text-green-600 text-xl" />
                        <div>
                          <h4 className="font-semibold text-green-800">¡Excelente!</h4>
                          <p className="text-green-700">Tu respuesta es correcta. ¡Sigue así!</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <FaTimes className="text-red-600 text-xl" />
                        <div>
                          <h4 className="font-semibold text-red-800">No es correcto</h4>
                          <p className="text-red-700">No te preocupes, puedes continuar con la siguiente pregunta.</p>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Navegación */}
              <div className="flex items-center justify-between">
                <button
                  onClick={preguntaAnterior}
                  disabled={progreso.preguntaActual === 0}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors ${
                    progreso.preguntaActual === 0
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-600 hover:bg-gray-700 text-white'
                  }`}
                >
                  <FaArrowLeft className="text-sm" />
                  <span>Anterior</span>
                </button>

                <div className="flex items-center space-x-4">
                  {mostrarFeedback && progreso.preguntaActual < progreso.totalPreguntas - 1 && (
                    <button
                      onClick={siguientePregunta}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <span>Siguiente</span>
                      <FaArrowRight className="text-sm" />
                    </button>
                  )}
                  
                  {mostrarFeedback && progreso.preguntaActual === progreso.totalPreguntas - 1 && (
                    <button
                      onClick={() => {
                        setCursoCompletado(true)
                        toast.success('¡Curso completado!')
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center space-x-2"
                    >
                      <FaTrophy className="text-sm" />
                      <span>Finalizar Curso</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </EmpleadoLayout>
  )
}
