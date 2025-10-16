import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/cursos/preguntas - Crear nueva pregunta
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden crear preguntas
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para crear preguntas' }, { status: 403 })
    }

    const body = await request.json()
    const { cursoId, pregunta, imagen, orden, respuestas } = body

    // Validaciones
    if (!cursoId || !pregunta || !respuestas || !Array.isArray(respuestas)) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    if (respuestas.length < 2) {
      return NextResponse.json({ error: 'Debe haber al menos 2 respuestas' }, { status: 400 })
    }

    if (!respuestas.some((r: any) => r.esCorrecta)) {
      return NextResponse.json({ error: 'Debe haber al menos una respuesta correcta' }, { status: 400 })
    }

    // Verificar que el curso existe y pertenece al usuario
    const curso = await prisma.curso.findFirst({
      where: {
        id: cursoId,
        creadoPor: session.user.id
      }
    })

    if (!curso) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    // Crear la pregunta con sus respuestas
    const preguntaCreada = await prisma.pregunta.create({
      data: {
        cursoId,
        pregunta,
        imagen: imagen || null,
        orden: orden || 1,
        respuestas: {
          create: respuestas.map((respuesta: any, index: number) => ({
            texto: respuesta.texto,
            esCorrecta: respuesta.esCorrecta,
            orden: index + 1
          }))
        }
      },
      include: {
        respuestas: true
      }
    })

    return NextResponse.json(preguntaCreada, { status: 201 })
  } catch (error) {
    console.error('Error al crear pregunta:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// GET /api/cursos/preguntas - Obtener preguntas de un curso
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const cursoId = searchParams.get('cursoId')

    if (!cursoId) {
      return NextResponse.json({ error: 'ID del curso requerido' }, { status: 400 })
    }

    const preguntas = await prisma.pregunta.findMany({
      where: { cursoId },
      include: {
        respuestas: {
          orderBy: { orden: 'asc' }
        }
      },
      orderBy: { orden: 'asc' }
    })

    return NextResponse.json(preguntas)
  } catch (error) {
    console.error('Error al obtener preguntas:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
