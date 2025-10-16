import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/empresa/cursos - Obtener cursos disponibles para la empresa
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empresas pueden acceder a esta API
    if (session.user.role !== 'EMPRESA') {
      return NextResponse.json({ error: 'No tienes permisos para acceder a esta información' }, { status: 403 })
    }

    // Obtener la empresa del usuario
    const empresa = await prisma.empresa.findUnique({
      where: { userId: session.user.id }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Obtener todos los cursos activos
    const cursos = await prisma.curso.findMany({
      where: { activo: true },
      include: {
        empresasSeleccionado: {
          where: { empresaId: empresa.id }
        },
        inscripciones: {
          where: {
            empleado: {
              empresaId: empresa.id
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Formatear datos para incluir si está seleccionado por la empresa
    const cursosFormateados = cursos.map(curso => ({
      id: curso.id,
      titulo: curso.titulo,
      descripcion: curso.descripcion,
      duracion: curso.duracion,
      nivel: curso.nivel,
      activo: curso.activo,
      createdAt: curso.createdAt,
      seleccionado: curso.empresasSeleccionado.length > 0,
      disponible: curso.empresasSeleccionado.length > 0 ? curso.empresasSeleccionado[0].disponible : false,
      inscripciones: curso.inscripciones.length
    }))

    return NextResponse.json(cursosFormateados)
  } catch (error) {
    console.error('Error al obtener cursos:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/empresa/cursos - Seleccionar/deseleccionar cursos para la empresa
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Solo empresas pueden seleccionar cursos
    if (session.user.role !== 'EMPRESA') {
      return NextResponse.json({ error: 'No tienes permisos para seleccionar cursos' }, { status: 403 })
    }

    const { cursoId, seleccionar, disponible } = await request.json()

    if (!cursoId) {
      return NextResponse.json({ error: 'ID del curso es requerido' }, { status: 400 })
    }

    // Obtener la empresa del usuario
    const empresa = await prisma.empresa.findUnique({
      where: { userId: session.user.id }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Verificar que el curso existe y está activo
    const curso = await prisma.curso.findUnique({
      where: { id: cursoId }
    })

    if (!curso) {
      return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 })
    }

    if (!curso.activo) {
      return NextResponse.json({ error: 'El curso no está activo' }, { status: 400 })
    }

    // Verificar si ya existe la relación
    const empresaCursoExistente = await prisma.empresaCurso.findUnique({
      where: {
        empresaId_cursoId: {
          empresaId: empresa.id,
          cursoId: cursoId
        }
      }
    })

    if (seleccionar) {
      if (empresaCursoExistente) {
        // Actualizar disponibilidad
        await prisma.empresaCurso.update({
          where: { id: empresaCursoExistente.id },
          data: { disponible: disponible !== undefined ? disponible : true }
        })
        return NextResponse.json({ 
          message: 'Disponibilidad del curso actualizada',
          seleccionado: true,
          disponible: disponible !== undefined ? disponible : true
        })
      } else {
        // Crear nueva relación
        await prisma.empresaCurso.create({
          data: {
            empresaId: empresa.id,
            cursoId: cursoId,
            disponible: disponible !== undefined ? disponible : true
          }
        })
        return NextResponse.json({ 
          message: 'Curso seleccionado correctamente',
          seleccionado: true,
          disponible: disponible !== undefined ? disponible : true
        }, { status: 201 })
      }
    } else {
      if (empresaCursoExistente) {
        // Eliminar relación
        await prisma.empresaCurso.delete({
          where: { id: empresaCursoExistente.id }
        })
        return NextResponse.json({ 
          message: 'Curso deseleccionado correctamente',
          seleccionado: false,
          disponible: false
        })
      } else {
        return NextResponse.json({ 
          message: 'El curso no estaba seleccionado',
          seleccionado: false,
          disponible: false
        })
      }
    }
  } catch (error) {
    console.error('Error al seleccionar curso:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
