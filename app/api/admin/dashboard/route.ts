import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/admin/dashboard - Obtener estadísticas globales del sistema para admin
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo admins pueden acceder a estas estadísticas
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a estas estadísticas' }, { status: 403 })
    }

    // Obtener estadísticas básicas primero
    const totalEmpresas = await prisma.empresa.count()
    const totalEmpleados = await prisma.empleado.count()
    const totalCursos = await prisma.curso.count()
    const cursosActivos = await prisma.curso.count({
      where: { activo: true }
    })
    const totalInscripciones = await prisma.inscripcionCurso.count()
    const inscripcionesCompletadas = await prisma.inscripcionCurso.count({
      where: { completado: true }
    })

    // Empleados activos (con manejo de errores)
    let empleadosActivos = 0
    try {
      const actividadResult = await prisma.actividadDiaria.groupBy({
        by: ['empleadoId'],
        where: {
          fecha: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      })
      empleadosActivos = actividadResult.length
    } catch (error) {
      console.log('No hay datos de actividad diaria o tabla no existe')
      empleadosActivos = 0
    }

    // Cursos más populares (con manejo de errores)
    let cursosPopulares: any[] = []
    try {
      const cursos = await prisma.curso.findMany({
        select: {
          id: true,
          titulo: true,
          inscripciones: {
            select: {
              id: true,
              completado: true
            }
          }
        },
        take: 5
      })
      cursosPopulares = cursos
    } catch (error) {
      console.log('Error al obtener cursos populares:', error)
      cursosPopulares = []
    }

    // Calcular tasa de completación
    const tasaCompletacion = totalInscripciones > 0 
      ? Math.round((inscripcionesCompletadas / totalInscripciones) * 100)
      : 0

    // Calcular estadísticas adicionales
    const promedioEmpleadosPorEmpresa = totalEmpresas > 0 
      ? Math.round(totalEmpleados / totalEmpresas)
      : 0

    // Obtener estadísticas de actividad reciente (últimos 7 días)
    let actividadReciente = {
      minutosEstudio: 0,
      preguntasRespondidas: 0,
      cursosTocados: 0
    }
    
    try {
      const actividad = await prisma.actividadDiaria.aggregate({
        where: {
          fecha: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        },
        _sum: {
          minutosEstudio: true,
          preguntasRespondidas: true,
          cursosTocados: true
        }
      })
      actividadReciente = {
        minutosEstudio: actividad._sum.minutosEstudio || 0,
        preguntasRespondidas: actividad._sum.preguntasRespondidas || 0,
        cursosTocados: actividad._sum.cursosTocados || 0
      }
    } catch (error) {
      console.log('No hay datos de actividad reciente o tabla no existe')
    }

    // Obtener crecimiento mensual de empleados
    const fechaHaceUnMes = new Date()
    fechaHaceUnMes.setMonth(fechaHaceUnMes.getMonth() - 1)
    
    const empleadosNuevos = await prisma.empleado.count({
      where: {
        createdAt: {
          gte: fechaHaceUnMes
        }
      }
    })

    const empresasNuevas = await prisma.empresa.count({
      where: {
        createdAt: {
          gte: fechaHaceUnMes
        }
      }
    })

    return NextResponse.json({
      estadisticas: {
        totalEmpresas,
        totalEmpleados,
        totalCursos,
        cursosActivos,
        totalInscripciones,
        inscripcionesCompletadas,
        tasaCompletacion,
        empleadosActivos,
        promedioEmpleadosPorEmpresa,
        empleadosNuevos,
        empresasNuevas
      },
      actividadReciente,
      cursosPopulares: cursosPopulares
        .sort((a, b) => b.inscripciones.length - a.inscripciones.length)
        .map(curso => ({
          id: curso.id,
          titulo: curso.titulo,
          totalInscripciones: curso.inscripciones.length,
          completadas: curso.inscripciones.filter((i: any) => i.completado).length,
          tasaCompletacion: curso.inscripciones.length > 0 
            ? Math.round((curso.inscripciones.filter((i: any) => i.completado).length / curso.inscripciones.length) * 100)
            : 0
        }))
    })
  } catch (error) {
    console.error('Error al obtener estadísticas del dashboard admin:', error)
    console.error('Error details:', error)
    return NextResponse.json({ 
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 })
  }
}
