import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/cursos/[id] - Obtener curso específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params

    const curso = await prisma.curso.findUnique({
      where: { id },
      include: {
        creador: {
          select: {
            name: true,
            email: true
          }
        },
        inscripciones: {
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
            }
          }
        },
        preguntas: {
          include: {
            respuestas: {
              orderBy: { orden: 'asc' }
            }
          },
          orderBy: { orden: 'asc' }
        }
      }
    })

    if (!curso) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    return NextResponse.json(curso)
  } catch (error) {
    console.error('Error al obtener curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/cursos/[id] - Actualizar curso
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden actualizar cursos
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para actualizar cursos' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { titulo, descripcion, contenido, duracion, nivel, activo } = body

    // Verificar que el curso existe
    const cursoExistente = await prisma.curso.findUnique({
      where: { id }
    })

    if (!cursoExistente) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    // Validaciones
    if (duracion && duracion <= 0) {
      return NextResponse.json({ error: 'La duración debe ser mayor a 0' }, { status: 400 })
    }

    if (nivel && !['Básico', 'Intermedio', 'Avanzado'].includes(nivel)) {
      return NextResponse.json({ error: 'Nivel inválido' }, { status: 400 })
    }

    const curso = await prisma.curso.update({
      where: { id },
      data: {
        ...(titulo && { titulo }),
        ...(descripcion && { descripcion }),
        ...(contenido !== undefined && { contenido }),
        ...(duracion && { duracion: parseInt(duracion) }),
        ...(nivel && { nivel }),
        ...(activo !== undefined && { activo })
      },
      include: {
        creador: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(curso)
  } catch (error) {
    console.error('Error al actualizar curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE /api/cursos/[id] - Eliminar curso
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden eliminar cursos
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para eliminar cursos' }, { status: 403 })
    }

    const { id } = await params

    // Verificar que el curso existe
    const cursoExistente = await prisma.curso.findUnique({
      where: { id }
    })

    if (!cursoExistente) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    // Eliminar el curso (las inscripciones se eliminarán automáticamente por CASCADE)
    await prisma.curso.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Curso eliminado correctamente' })
  } catch (error) {
    console.error('Error al eliminar curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
