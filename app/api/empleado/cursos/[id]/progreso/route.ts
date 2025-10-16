import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empleado/cursos/[id]/progreso - Obtener progreso del empleado en un curso
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden acceder a su progreso
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para ver este progreso' }, { status: 403 })
    }

    const { id: cursoId } = await params

    // Obtener el empleado del usuario
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Verificar que el empleado está inscrito en el curso
    const inscripcion = await prisma.inscripcionCurso.findUnique({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      },
      include: {
        curso: {
          include: {
            preguntas: true
          }
        }
      }
    })

    if (!inscripcion) {
      return NextResponse.json({ error: 'No estás inscrito en este curso' }, { status: 404 })
    }

    // Obtener respuestas del empleado para este curso
    const respuestasEmpleado = await prisma.respuestaEmpleado.findMany({
      where: {
        empleadoId: empleado.id,
        pregunta: {
          cursoId: cursoId
        }
      }
    })

    // Calcular estadísticas
    const totalPreguntas = inscripcion.curso.preguntas.length
    const respuestasCorrectas = respuestasEmpleado.filter(r => r.esCorrecta).length
    const preguntaActual = Math.min(respuestasEmpleado.length, totalPreguntas)
    const completado = inscripcion.completado

    return NextResponse.json({
      cursoId,
      preguntaActual,
      totalPreguntas,
      respuestasCorrectas,
      progreso: inscripcion.progreso,
      completado,
      inscripcionId: inscripcion.id
    })
  } catch (error) {
    console.error('Error al obtener progreso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/empleado/cursos/[id]/progreso - Registrar respuesta del empleado o reiniciar curso
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden registrar respuestas
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para registrar respuestas' }, { status: 403 })
    }

    const { id: cursoId } = await params
    const body = await request.json()
    const { preguntaId, respuestaId, esCorrecta, action } = body

    // Manejar reinicio del curso
    if (action === 'restart') {
      return await restartCourse(session.user.id, cursoId)
    }

    if (!preguntaId || !respuestaId) {
      return NextResponse.json({ error: 'ID de pregunta y respuesta son requeridos' }, { status: 400 })
    }

    // Obtener el empleado del usuario
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Verificar que el empleado está inscrito en el curso
    const inscripcion = await prisma.inscripcionCurso.findUnique({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      },
      include: {
        curso: {
          include: {
            preguntas: true
          }
        }
      }
    })

    if (!inscripcion) {
      return NextResponse.json({ error: 'No estás inscrito en este curso' }, { status: 404 })
    }

    // Verificar que la pregunta pertenece al curso
    const pregunta = inscripcion.curso.preguntas.find(p => p.id === preguntaId)
    if (!pregunta) {
      return NextResponse.json({ error: 'Pregunta no encontrada en este curso' }, { status: 404 })
    }

    // Verificar que no se ha respondido esta pregunta antes
    const respuestaExistente = await prisma.respuestaEmpleado.findUnique({
      where: {
        empleadoId_preguntaId: {
          empleadoId: empleado.id,
          preguntaId: preguntaId
        }
      }
    })

    if (respuestaExistente) {
      return NextResponse.json({ error: 'Ya has respondido esta pregunta' }, { status: 400 })
    }

    // Registrar la respuesta usando transacción
    const resultado = await prisma.$transaction(async (tx) => {
      // Crear respuesta del empleado
      await tx.respuestaEmpleado.create({
        data: {
          empleadoId: empleado.id,
          preguntaId: preguntaId,
          respuestaId: respuestaId,
          esCorrecta,
          cursoId: cursoId
        }
      })

      // Registrar actividad diaria
      await registrarActividadDiaria(tx, empleado.id, cursoId)

      // Obtener todas las respuestas del empleado para este curso
      const todasLasRespuestas = await tx.respuestaEmpleado.findMany({
        where: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      })

      const totalPreguntas = inscripcion.curso.preguntas.length
      const respuestasCorrectas = todasLasRespuestas.filter(r => r.esCorrecta).length
      const progreso = Math.round((todasLasRespuestas.length / totalPreguntas) * 100)
      const completado = todasLasRespuestas.length === totalPreguntas

      // Actualizar inscripción
      const inscripcionActualizada = await tx.inscripcionCurso.update({
        where: { id: inscripcion.id },
        data: {
          progreso,
          completado,
          updatedAt: new Date()
        }
      })

      return {
        progreso,
        completado,
        respuestasCorrectas,
        totalPreguntas: todasLasRespuestas.length
      }
    })

    return NextResponse.json({
      message: 'Respuesta registrada correctamente',
      ...resultado
    })
  } catch (error) {
    console.error('Error al registrar respuesta:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// Función auxiliar para reiniciar un curso
async function restartCourse(userId: string, cursoId: string) {
  try {
    // Obtener el empleado del usuario
    const empleado = await prisma.empleado.findUnique({
      where: { userId: userId }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Verificar que el empleado está inscrito en el curso
    const inscripcion = await prisma.inscripcionCurso.findUnique({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      }
    })

    if (!inscripcion) {
      return NextResponse.json({ error: 'No estás inscrito en este curso' }, { status: 404 })
    }

    // Reiniciar el curso usando transacción
    const resultado = await prisma.$transaction(async (tx) => {
      // Eliminar todas las respuestas del empleado para este curso
      await tx.respuestaEmpleado.deleteMany({
        where: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      })

      // Resetear la inscripción
      const inscripcionActualizada = await tx.inscripcionCurso.update({
        where: { id: inscripcion.id },
        data: {
          progreso: 0,
          completado: false,
          updatedAt: new Date()
        }
      })

      return inscripcionActualizada
    })

    return NextResponse.json({
      message: 'Curso reiniciado correctamente',
      progreso: 0,
      completado: false,
      preguntaActual: 0,
      respuestasCorrectas: 0
    })
  } catch (error) {
    console.error('Error al reiniciar curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// Función auxiliar para registrar actividad diaria
async function registrarActividadDiaria(tx: any, empleadoId: string, cursoId: string) {
  try {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0) // Inicio del día

    // Obtener o crear registro de actividad diaria
    const actividadExistente = await tx.actividadDiaria.findUnique({
      where: {
        empleadoId_fecha: {
          empleadoId: empleadoId,
          fecha: hoy
        }
      }
    })

    // Obtener duración del curso para calcular minutos de estudio
    const curso = await tx.curso.findUnique({
      where: { id: cursoId },
      select: { duracion: true }
    })

    const minutosEstudio = curso ? Math.round(curso.duracion / 10) : 5 // Aproximación: 10% del curso por pregunta

    if (actividadExistente) {
      // Actualizar actividad existente
      await tx.actividadDiaria.update({
        where: { id: actividadExistente.id },
        data: {
          preguntasRespondidas: actividadExistente.preguntasRespondidas + 1,
          minutosEstudio: actividadExistente.minutosEstudio + minutosEstudio,
          updatedAt: new Date()
        }
      })
    } else {
      // Crear nueva actividad diaria
      await tx.actividadDiaria.create({
        data: {
          empleadoId: empleadoId,
          fecha: hoy,
          preguntasRespondidas: 1,
          minutosEstudio: minutosEstudio,
          cursosTocados: 1
        }
      })
    }
  } catch (error) {
    console.error('Error al registrar actividad diaria:', error)
    // No lanzar error para no interrumpir el flujo principal
  }
}