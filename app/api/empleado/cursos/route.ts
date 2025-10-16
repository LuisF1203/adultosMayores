import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empleado/cursos - Obtener cursos disponibles e inscripciones del empleado
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden acceder a sus cursos
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para ver cursos de empleado' }, { status: 403 })
    }

    // Obtener el empleado del usuario
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Obtener cursos disponibles para el empleado (seleccionados por su empresa)
    const cursosDisponibles = await prisma.curso.findMany({
      where: { 
        activo: true,
        empresasSeleccionado: {
          some: {
            empresaId: empleado.empresaId,
            disponible: true
          }
        }
      },
      include: {
        inscripciones: {
          where: {
            empleadoId: empleado.id
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Formatear datos para el frontend
    const cursos = cursosDisponibles.map(curso => ({
      id: curso.id,
      titulo: curso.titulo,
      descripcion: curso.descripcion,
      duracion: curso.duracion,
      nivel: curso.nivel,
      activo: curso.activo,
      createdAt: curso.createdAt,
      inscrito: curso.inscripciones.length > 0,
      progreso: curso.inscripciones.length > 0 ? curso.inscripciones[0].progreso : 0,
      completado: curso.inscripciones.length > 0 ? curso.inscripciones[0].completado : false,
      inscripcionId: curso.inscripciones.length > 0 ? curso.inscripciones[0].id : null
    }))

    return NextResponse.json(cursos)
  } catch (error) {
    console.error('Error al obtener cursos del empleado:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/empleado/cursos - Inscribirse a un curso
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empleados pueden inscribirse
    if (session.user.role !== 'EMPLEADO') {
      return NextResponse.json({ error: 'No tienes permisos para inscribirte a cursos' }, { status: 403 })
    }

    const { cursoId } = await request.json()

    if (!cursoId) {
      return NextResponse.json({ error: 'ID del curso es requerido' }, { status: 400 })
    }

    // Obtener el empleado del usuario
    const empleado = await prisma.empleado.findUnique({
      where: { userId: session.user.id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Verificar que el curso existe y está disponible para la empresa
    const curso = await prisma.curso.findFirst({
      where: { 
        id: cursoId,
        activo: true,
        empresasSeleccionado: {
          some: {
            empresaId: empleado.empresaId,
            disponible: true
          }
        }
      }
    })

    if (!curso) {
      return NextResponse.json({ error: 'Curso no disponible para tu empresa' }, { status: 404 })
    }

    // Verificar si ya está inscrito
    const inscripcionExistente = await prisma.inscripcionCurso.findUnique({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoId
        }
      }
    })

    if (inscripcionExistente) {
      return NextResponse.json({ error: 'Ya estás inscrito en este curso' }, { status: 400 })
    }

    // Crear la inscripción
    const inscripcion = await prisma.inscripcionCurso.create({
      data: {
        empleadoId: empleado.id,
        cursoId: cursoId,
        progreso: 0,
        completado: false
      }
    })

    return NextResponse.json({ 
      message: 'Inscripción exitosa',
      inscripcionId: inscripcion.id
    }, { status: 201 })
  } catch (error) {
    console.error('Error al inscribirse al curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}