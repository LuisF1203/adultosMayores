import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// PUT /api/cursos/preguntas/[id] - Actualizar pregunta
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden actualizar preguntas
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para actualizar preguntas' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { pregunta, imagen, orden, respuestas } = body

    // Validaciones
    if (!pregunta || !respuestas || !Array.isArray(respuestas)) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    if (respuestas.length < 2) {
      return NextResponse.json({ error: 'Debe haber al menos 2 respuestas' }, { status: 400 })
    }

    if (!respuestas.some((r: any) => r.esCorrecta)) {
      return NextResponse.json({ error: 'Debe haber al menos una respuesta correcta' }, { status: 400 })
    }

    // Verificar que la pregunta existe
    const preguntaExistente = await prisma.pregunta.findUnique({
      where: { id },
      include: {
        curso: true
      }
    })

    if (!preguntaExistente) {
      return NextResponse.json({ error: 'Pregunta no encontrada' }, { status: 404 })
    }

    // Verificar que el curso pertenece al usuario
    if (preguntaExistente.curso.creadoPor !== session.user.id) {
      return NextResponse.json({ error: 'No tienes permisos para actualizar esta pregunta' }, { status: 403 })
    }

    // Actualizar la pregunta y sus respuestas en una transacción
    const preguntaActualizada = await prisma.$transaction(async (tx) => {
      // Actualizar la pregunta
      const preguntaActualizada = await tx.pregunta.update({
        where: { id },
        data: {
          pregunta,
          imagen: imagen || null,
          orden: orden || 1
        }
      })

      // Eliminar respuestas existentes
      await tx.respuesta.deleteMany({
        where: { preguntaId: id }
      })

      // Crear nuevas respuestas
      const nuevasRespuestas = await Promise.all(
        respuestas.map((respuesta: any, index: number) =>
          tx.respuesta.create({
            data: {
              preguntaId: id,
              texto: respuesta.texto,
              esCorrecta: respuesta.esCorrecta,
              orden: index + 1
            }
          })
        )
      )

      return {
        ...preguntaActualizada,
        respuestas: nuevasRespuestas
      }
    })

    return NextResponse.json(preguntaActualizada)
  } catch (error) {
    console.error('Error al actualizar pregunta:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE /api/cursos/preguntas/[id] - Eliminar pregunta
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo administradores pueden eliminar preguntas
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No tienes permisos para eliminar preguntas' }, { status: 403 })
    }

    const { id } = await params

    // Verificar que la pregunta existe
    const preguntaExistente = await prisma.pregunta.findUnique({
      where: { id },
      include: {
        curso: true
      }
    })

    if (!preguntaExistente) {
      return NextResponse.json({ error: 'Pregunta no encontrada' }, { status: 404 })
    }

    // Verificar que el curso pertenece al usuario
    if (preguntaExistente.curso.creadoPor !== session.user.id) {
      return NextResponse.json({ error: 'No tienes permisos para eliminar esta pregunta' }, { status: 403 })
    }

    // Eliminar la pregunta (las respuestas se eliminan automáticamente por CASCADE)
    await prisma.pregunta.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Pregunta eliminada correctamente' })
  } catch (error) {
    console.error('Error al eliminar pregunta:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
