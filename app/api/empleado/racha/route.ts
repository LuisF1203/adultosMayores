import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empleado/racha - Obtener información de racha del empleado
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden acceder a su racha
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a esta información' }, { status: 403 })
    }

    // Obtener el empleado
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Calcular racha actual
    const rachaActual = await calcularRachaActual(empleado.id)
    const mejorRacha = await calcularMejorRacha(empleado.id)
    
    // Obtener actividad de los últimos 7 días
    const ultimos7Dias = await obtenerActividadUltimos7Dias(empleado.id)
    
    // Obtener estadísticas de hoy
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    
    const actividadHoy = await prisma.actividadDiaria.findUnique({
      where: {
        empleadoId_fecha: {
          empleadoId: empleado.id,
          fecha: hoy
        }
      }
    })

    return NextResponse.json({
      rachaActual,
      mejorRacha,
      actividadHoy: actividadHoy ? {
        preguntasRespondidas: actividadHoy.preguntasRespondidas,
        minutosEstudio: actividadHoy.minutosEstudio,
        cursosTocados: actividadHoy.cursosTocados
      } : null,
      ultimos7Dias,
      mensajeRacha: generarMensajeRacha(rachaActual)
    })
  } catch (error) {
    console.error('Error al obtener racha:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// Función para calcular racha actual
async function calcularRachaActual(empleadoId: string): Promise<number> {
  try {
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
          rachaActual++
        } else {
          mejorRacha = Math.max(mejorRacha, rachaActual)
          rachaActual = 1
        }
      }

      fechaAnterior = fechaActual
    }

    mejorRacha = Math.max(mejorRacha, rachaActual)
    return mejorRacha
  } catch (error) {
    console.error('Error al calcular mejor racha:', error)
    return 0
  }
}

// Función para obtener actividad de los últimos 7 días
async function obtenerActividadUltimos7Dias(empleadoId: string) {
  try {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const hace7Dias = new Date(hoy)
    hace7Dias.setDate(hace7Dias.getDate() - 6) // Incluir hoy

    const actividades = await prisma.actividadDiaria.findMany({
      where: {
        empleadoId,
        fecha: {
          gte: hace7Dias,
          lte: hoy
        }
      },
      select: {
        fecha: true,
        preguntasRespondidas: true,
        minutosEstudio: true
      },
      orderBy: { fecha: 'asc' }
    })

    // Crear array de 7 días con datos
    const ultimos7Dias = []
    for (let i = 0; i < 7; i++) {
      const fecha = new Date(hace7Dias)
      fecha.setDate(fecha.getDate() + i)
      
      const actividad = actividades.find(a => {
        const fechaActividad = new Date(a.fecha)
        fechaActividad.setHours(0, 0, 0, 0)
        return fechaActividad.getTime() === fecha.getTime()
      })

      ultimos7Dias.push({
        fecha: fecha.toISOString().split('T')[0],
        dia: fecha.toLocaleDateString('es-ES', { weekday: 'short' }),
        activo: !!actividad,
        preguntasRespondidas: actividad?.preguntasRespondidas || 0,
        minutosEstudio: actividad?.minutosEstudio || 0
      })
    }

    return ultimos7Dias
  } catch (error) {
    console.error('Error al obtener actividad de últimos 7 días:', error)
    return []
  }
}

// Función para generar mensaje motivacional basado en la racha
function generarMensajeRacha(racha: number): string {
  if (racha === 0) {
    return "¡Comienza tu racha de aprendizaje hoy!"
  } else if (racha === 1) {
    return "¡Excelente! Mantén el ritmo"
  } else if (racha < 7) {
    return `¡Increíble! ${racha} días seguidos aprendiendo`
  } else if (racha < 30) {
    return `¡Impresionante! ${racha} días de racha`
  } else {
    return `¡Eres un maestro! ${racha} días consecutivos`
  }
}
