import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/cursos - Obtener todos los cursos
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const cursos = await prisma.curso.findMany({
      include: {
        creador: {
          select: {
            name: true,
            email: true
          }
        },
        inscripciones: {
          select: {
            id: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const cursosConInscripciones = cursos.map(curso => ({
      ...curso,
      inscripciones: curso.inscripciones.length
    }))

    return NextResponse.json(cursosConInscripciones)
  } catch (error) {
    console.error('Error al obtener cursos:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/cursos - Crear nuevo curso
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden crear cursos
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para crear cursos' }, { status: 403 })
    }

    const body = await request.json()
    const { titulo, descripcion, duracion, nivel } = body

    // Validaciones
    if (!titulo || !descripcion || !duracion || !nivel) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    if (duracion <= 0) {
      return NextResponse.json({ error: 'La duración debe ser mayor a 0' }, { status: 400 })
    }

    if (!['Básico', 'Intermedio', 'Avanzado'].includes(nivel)) {
      return NextResponse.json({ error: 'Nivel inválido' }, { status: 400 })
    }

    const curso = await prisma.curso.create({
      data: {
        titulo,
        descripcion,
        duracion: parseInt(duracion),
        nivel,
        creadoPor: session.user.id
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

    return NextResponse.json(curso, { status: 201 })
  } catch (error: any) {
    console.error('Error al crear curso:', error)
    
    // Error de restricción única (título duplicado)
    if (error.code === 'P2002') {
      return NextResponse.json({ 
        error: 'Ya existe un curso con ese título. Por favor, elige un título diferente.' 
      }, { status: 409 })
    }
    
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
