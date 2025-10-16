import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empresa/dashboard - Obtener estadísticas del dashboard de empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empresas pueden acceder a estas estadísticas
    if (session.user.role !== 'EMPRESA') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a estas estadísticas' }, { status: 403 })
    }

    // Obtener la empresa del usuario
    const empresa = await prisma.empresa.findUnique({
      where: { userId: session.user.id },
      include: {
        empleados: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            },
            inscripciones: {
              include: {
                curso: {
                  select: {
                    id: true,
                    titulo: true,
                    duracion: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Calcular estadísticas
    const totalEmpleados = empresa.empleados.length
    
    // Obtener cursos seleccionados por la empresa
    const cursosSeleccionados = await prisma.empresaCurso.count({
      where: { empresaId: empresa.id }
    })
    
    const cursosDisponibles = await prisma.empresaCurso.count({
      where: { 
        empresaId: empresa.id,
        disponible: true
      }
    })
    
    const totalInscripciones = empresa.empleados.reduce((acc, empleado) => acc + empleado.inscripciones.length, 0)
    const cursosCompletados = empresa.empleados.reduce((acc, empleado) => 
      acc + empleado.inscripciones.filter(inscripcion => inscripcion.completado).length, 0
    )
    const progresoPromedio = totalInscripciones > 0 
      ? Math.round(empresa.empleados.reduce((acc, empleado) => 
          acc + empleado.inscripciones.reduce((accInscripcion, inscripcion) => 
            accInscripcion + inscripcion.progreso, 0
          ), 0
        ) / totalInscripciones)
      : 0

    // Obtener cursos más populares
    const cursosPopulares = await prisma.curso.findMany({
      where: { activo: true },
      include: {
        inscripciones: {
          where: {
            empleado: {
              empresaId: empresa.id
            }
          }
        }
      },
      orderBy: {
        inscripciones: {
          _count: 'desc'
        }
      },
      take: 3
    })

    // Obtener empleados con mejor progreso
    const empleadosTop = empresa.empleados
      .map(empleado => {
        const totalProgreso = empleado.inscripciones.reduce((acc, inscripcion) => acc + inscripcion.progreso, 0)
        const promedioProgreso = empleado.inscripciones.length > 0 ? totalProgreso / empleado.inscripciones.length : 0
        return {
          id: empleado.id,
          name: empleado.user.name,
          email: empleado.user.email,
          cursosCompletados: empleado.inscripciones.filter(i => i.completado).length,
          progresoPromedio: Math.round(promedioProgreso)
        }
      })
      .sort((a, b) => b.progresoPromedio - a.progresoPromedio)
      .slice(0, 5)

    return NextResponse.json({
      empresa: {
        id: empresa.id,
        nombre: empresa.nombre
      },
      estadisticas: {
        totalEmpleados,
        cursosSeleccionados,
        cursosDisponibles,
        cursosCompletados,
        progresoPromedio
      },
      cursosPopulares: cursosPopulares.map(curso => ({
        id: curso.id,
        titulo: curso.titulo,
        inscripciones: curso.inscripciones.length,
        completados: curso.inscripciones.filter(i => i.completado).length
      })),
      empleadosTop
    })
  } catch (error) {
    console.error('Error al obtener estadísticas del dashboard:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
