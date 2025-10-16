import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empleado/perfil - Obtener perfil del empleado
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden acceder a su perfil
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a este perfil' }, { status: 403 })
    }

    // Obtener el empleado con su empresa
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
          }
        },
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        },
        inscripciones: {
          include: {
            curso: {
              select: {
                duracion: true
              }
            }
          }
        }
      }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Calcular estadísticas
    const cursosCompletados = empleado.inscripciones.filter(i => i.completado).length
    const cursosEnProgreso = empleado.inscripciones.filter(i => !i.completado).length
    const totalCursos = empleado.inscripciones.length
    
    // Calcular promedio de puntuación
    const puntuaciones = empleado.inscripciones
      .filter(i => i.completado)
      .map(i => i.progreso)
    const promedioPuntuacion = puntuaciones.length > 0 
      ? Math.round(puntuaciones.reduce((acc, p) => acc + p, 0) / puntuaciones.length)
      : 0

    // Calcular tiempo total de estudio
    const tiempoTotalEstudio = empleado.inscripciones
      .filter(i => i.completado)
      .reduce((acc, inscripcion) => acc + inscripcion.curso.duracion, 0)

    return NextResponse.json({
      id: empleado.id,
      name: empleado.user.name,
      email: empleado.user.email,
      empresa: empleado.empresa,
      fechaIngreso: empleado.user.createdAt,
      cursosCompletados,
      cursosEnProgreso,
      totalCursos,
      promedioPuntuacion,
      tiempoTotalEstudio
    })
  } catch (error) {
    console.error('Error al obtener perfil:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/empleado/perfil - Actualizar perfil del empleado
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden actualizar su perfil
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para actualizar este perfil' }, { status: 403 })
    }

    const { name, email } = await request.json()

    if (!name || !email) {
      return NextResponse.json({ error: 'Nombre y email son requeridos' }, { status: 400 })
    }

    // Verificar que el email no esté en uso por otro usuario
    const existingUser = await prisma.user.findFirst({
      where: {
        email: email,
        id: { not: session.user.id }
      }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'El email ya está en uso por otro usuario' }, { status: 400 })
    }

    // Actualizar el usuario
    const usuarioActualizado = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        email
      },
      select: {
        id: true,
        name: true,
        email: true
      }
    })

    return NextResponse.json({
      message: 'Perfil actualizado correctamente',
      ...usuarioActualizado
    })
  } catch (error) {
    console.error('Error al actualizar perfil:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
