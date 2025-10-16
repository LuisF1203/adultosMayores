import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empresa/empleados - Obtener empleados de la empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empresas pueden acceder a sus empleados
    if (session.user.role !== 'EMPRESA') {
      return NextResponse.json({ error: 'No tienes permisos para ver empleados' }, { status: 403 })
    }

    // Obtener la empresa del usuario
    const empresa = await prisma.empresa.findUnique({
      where: { userId: session.user.id }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Obtener empleados con sus estadísticas
    const empleados = await prisma.empleado.findMany({
      where: { empresaId: empresa.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
          }
        },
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
          }
        }
      },
      orderBy: {
        user: {
          name: 'asc'
        }
      }
    })

    // Enriquecer datos con estadísticas
    const empleadosConEstadisticas = empleados.map(empleado => {
      const cursosCompletados = empleado.inscripciones.filter(i => i.completado).length
      const totalProgreso = empleado.inscripciones.reduce((acc, inscripcion) => acc + inscripcion.progreso, 0)
      const progresoPromedio = empleado.inscripciones.length > 0 ? totalProgreso / empleado.inscripciones.length : 0

      return {
        id: empleado.id,
        userId: empleado.user.id,
        name: empleado.user.name,
        email: empleado.user.email,
        fechaIngreso: empleado.user.createdAt,
        estadisticas: {
          totalCursos: empleado.inscripciones.length,
          cursosCompletados,
          progresoPromedio: Math.round(progresoPromedio)
        },
        cursos: empleado.inscripciones.map(inscripcion => ({
          id: inscripcion.curso.id,
          titulo: inscripcion.curso.titulo,
          nivel: inscripcion.curso.nivel,
          duracion: inscripcion.curso.duracion,
          progreso: inscripcion.progreso,
          completado: inscripcion.completado,
          fechaInscripcion: inscripcion.createdAt
        }))
      }
    })

    return NextResponse.json(empleadosConEstadisticas)
  } catch (error) {
    console.error('Error al obtener empleados:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
