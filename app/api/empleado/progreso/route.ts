import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empleado/progreso - Obtener progreso detallado del empleado
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden acceder a su progreso
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a este progreso' }, { status: 403 })
    }

    // Obtener el empleado con sus inscripciones
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id },
      include: {
        inscripciones: {
          include: {
            curso: {
              select: {
                id: true,
                titulo: true,
                nivel: true,
                duracion: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Calcular estadísticas generales
    const cursosCompletados = empleado.inscripciones.filter(i => i.completado).length
    const cursosEnProgreso = empleado.inscripciones.filter(i => !i.completado).length
    const totalCursos = empleado.inscripciones.length
    
    // Calcular promedio de puntuación real basado en respuestas correctas
    const cursosCompletadosIds = empleado.inscripciones
      .filter(i => i.completado)
      .map(i => i.cursoId)

    let promedioPuntuacion = 0
    if (cursosCompletadosIds.length > 0) {
      const puntuacionesReales = await Promise.all(
        cursosCompletadosIds.map(async (cursoId) => {
          const respuestasCorrectas = await prisma.respuestaEmpleado.count({
            where: {
              empleadoId: empleado.id,
              cursoId: cursoId,
              esCorrecta: true
            }
          })
          
          const totalPreguntas = await prisma.pregunta.count({
            where: { cursoId: cursoId }
          })
          
          return totalPreguntas > 0 ? (respuestasCorrectas / totalPreguntas) * 100 : 0
        })
      )
      
      promedioPuntuacion = Math.round(
        puntuacionesReales.reduce((acc, p) => acc + p, 0) / puntuacionesReales.length
      )
    }

    // Calcular tiempo total de estudio real desde actividad diaria
    const actividadTotal = await prisma.actividadDiaria.aggregate({
      where: { empleadoId: empleado.id },
      _sum: { minutosEstudio: true }
    })
    const tiempoTotalEstudio = actividadTotal._sum.minutosEstudio || 0

    // Calcular estadísticas de respuestas
    const totalRespuestas = await prisma.respuestaEmpleado.count({
      where: { empleadoId: empleado.id }
    })
    
    const respuestasCorrectas = await prisma.respuestaEmpleado.count({
      where: { 
        empleadoId: empleado.id,
        esCorrecta: true
      }
    })

    // Calcular racha de aprendizaje usando actividad diaria
    const rachaActual = await calcularRachaActual(empleado.id)
    const mejorRacha = await calcularMejorRacha(empleado.id)

    // Formatear cursos para el frontend
    const cursos = empleado.inscripciones.map(inscripcion => ({
      id: inscripcion.curso.id,
      titulo: inscripcion.curso.titulo,
      nivel: inscripcion.curso.nivel,
      progreso: inscripcion.progreso,
      completado: inscripcion.completado,
      fechaInicio: inscripcion.createdAt,
      fechaCompletado: inscripcion.completado ? inscripcion.updatedAt : undefined,
      puntuacion: inscripcion.completado ? inscripcion.progreso : undefined,
      intentos: 1 // Por ahora, cada inscripción es un intento
    }))

    // Generar logros
    const logros = await generarLogros(empleado.id, {
      cursosCompletados,
      promedioPuntuacion,
      tiempoTotalEstudio,
      rachaActual
    })

    return NextResponse.json({
      estadisticas: {
        cursosCompletados,
        cursosEnProgreso,
        totalCursos,
        promedioPuntuacion,
        tiempoTotalEstudio,
        rachaActual,
        mejorRacha,
        totalRespuestas,
        respuestasCorrectas,
        porcentajeRespuestasCorrectas: totalRespuestas > 0 ? Math.round((respuestasCorrectas / totalRespuestas) * 100) : 0
      },
      cursos,
      logros
    })
  } catch (error) {
    console.error('Error al obtener progreso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// Función para calcular racha actual
async function calcularRachaActual(empleadoId: string): Promise<number> {
  try {
    // Obtener las actividades diarias del empleado ordenadas por fecha descendente
    const actividades = await prisma.actividadDiaria.findMany({
      where: { empleadoId },
      select: { fecha: true },
      orderBy: { fecha: 'desc' }
    })

    if (actividades.length === 0) return 0

    let racha = 0
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    for (let i = 0; i < actividades.length; i++) {
      const fechaActividad = new Date(actividades[i].fecha)
      fechaActividad.setHours(0, 0, 0, 0)
      
      const diasDiferencia = Math.floor((hoy.getTime() - fechaActividad.getTime()) / (1000 * 60 * 60 * 24))
      
      if (diasDiferencia === racha) {
        racha++
      } else {
        break
      }
    }

    return racha
  } catch (error) {
    console.error('Error al calcular racha actual:', error)
    return 0
  }
}

// Función para calcular mejor racha
async function calcularMejorRacha(empleadoId: string): Promise<number> {
  try {
    // Obtener todas las actividades diarias ordenadas por fecha
    const actividades = await prisma.actividadDiaria.findMany({
      where: { empleadoId },
      select: { fecha: true },
      orderBy: { fecha: 'asc' }
    })

    if (actividades.length === 0) return 0

    let mejorRacha = 0
    let rachaActual = 0
    let fechaAnterior: Date | null = null

    for (const actividad of actividades) {
      const fechaActual = new Date(actividad.fecha)
      fechaActual.setHours(0, 0, 0, 0)

      if (fechaAnterior === null) {
        rachaActual = 1
      } else {
        const diasDiferencia = Math.floor((fechaActual.getTime() - fechaAnterior.getTime()) / (1000 * 60 * 60 * 24))
        
        if (diasDiferencia === 1) {
          // Día consecutivo
          rachaActual++
        } else {
          // Rompió la racha
          mejorRacha = Math.max(mejorRacha, rachaActual)
          rachaActual = 1
        }
      }

      fechaAnterior = fechaActual
    }

    // Verificar la última racha
    mejorRacha = Math.max(mejorRacha, rachaActual)

    return mejorRacha
  } catch (error) {
    console.error('Error al calcular mejor racha:', error)
    return 0
  }
}

// Función para generar logros
async function generarLogros(empleadoId: string, estadisticas: any) {
  const logros = [
    {
      id: 'primer_curso',
      titulo: 'Primer Paso',
      descripcion: 'Completa tu primer curso',
      icono: 'FaGraduationCap',
      desbloqueado: estadisticas.cursosCompletados >= 1,
      fechaDesbloqueo: estadisticas.cursosCompletados >= 1 ? new Date().toISOString() : undefined
    },
    {
      id: 'estudiante_dedicado',
      titulo: 'Estudiante Dedicado',
      descripcion: 'Completa 5 cursos',
      icono: 'FaTrophy',
      desbloqueado: estadisticas.cursosCompletados >= 5,
      fechaDesbloqueo: estadisticas.cursosCompletados >= 5 ? new Date().toISOString() : undefined
    },
    {
      id: 'excelencia',
      titulo: 'Excelencia Académica',
      descripcion: 'Mantén un promedio del 90% o más',
      icono: 'FaStar',
      desbloqueado: estadisticas.promedioPuntuacion >= 90,
      fechaDesbloqueo: estadisticas.promedioPuntuacion >= 90 ? new Date().toISOString() : undefined
    },
    {
      id: 'maraton',
      titulo: 'Maratón de Estudio',
      descripcion: 'Estudia más de 5 horas en total',
      icono: 'FaClock',
      desbloqueado: estadisticas.tiempoTotalEstudio >= 300,
      fechaDesbloqueo: estadisticas.tiempoTotalEstudio >= 300 ? new Date().toISOString() : undefined
    },
    {
      id: 'racha_7',
      titulo: 'Racha de 7 Días',
      descripcion: 'Mantén una racha de 7 días consecutivos',
      icono: 'FaFire',
      desbloqueado: estadisticas.rachaActual >= 7,
      fechaDesbloqueo: estadisticas.rachaActual >= 7 ? new Date().toISOString() : undefined
    },
    {
      id: 'maestro',
      titulo: 'Maestro del Aprendizaje',
      descripcion: 'Completa 10 cursos',
      icono: 'FaCrown',
      desbloqueado: estadisticas.cursosCompletados >= 10,
      fechaDesbloqueo: estadisticas.cursosCompletados >= 10 ? new Date().toISOString() : undefined
    }
  ]

  return logros
}
