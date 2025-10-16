import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/cursos/[id]/inscribir - Inscribir empleado a curso
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empresas pueden inscribir empleados
    if (session.user.role !== 'EMPRESA') {
      return NextResponse.json({ error: 'No tienes permisos para inscribir empleados' }, { status: 403 })
    }

    const body = await request.json()
    const { empleadoId } = body

    if (!empleadoId) {
      return NextResponse.json({ error: 'ID del empleado es requerido' }, { status: 400 })
    }

    // Obtener los parámetros
    const { id } = await params

    // Verificar que el curso existe y está activo
    const curso = await prisma.curso.findUnique({
      where: { id }
    })

    if (!curso) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    if (!curso.activo) {
      return NextResponse.json({ error: 'El curso no está disponible' }, { status: 400 })
    }

    // Verificar que el empleado existe y pertenece a la empresa
    const empleado = await prisma.empleado.findUnique({
      where: { id: empleadoId },
      include: {
        empresa: {
          select: {
            userId: true
          }
        }
      }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Verificar que el empleado pertenece a la empresa del usuario
    if (empleado.empresa.userId !== session.user.id) {
      return NextResponse.json({ error: 'No tienes permisos para inscribir a este empleado' }, { status: 403 })
    }

    // Verificar si el empleado ya está inscrito
    const inscripcionExistente = await prisma.inscripcionCurso.findUnique({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleadoId,
          cursoId: id
        }
      }
    })

    if (inscripcionExistente) {
      return NextResponse.json({ error: 'El empleado ya está inscrito en este curso' }, { status: 400 })
    }

    // Crear la inscripción
    const inscripcion = await prisma.inscripcionCurso.create({
      data: {
        empleadoId: empleadoId,
        cursoId: id
      },
      include: {
        empleado: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        },
        curso: {
          select: {
            titulo: true
          }
        }
      }
    })

    return NextResponse.json(inscripcion, { status: 201 })
  } catch (error) {
    console.error('Error al inscribir empleado:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
