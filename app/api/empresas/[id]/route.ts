import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// GET - Obtener empresa por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params

    const empresa = await prisma.empresa.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            createdAt: true
          }
        },
        empleados: {
          select: {
            id: true
          }
        }
      }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    return NextResponse.json(empresa)
  } catch (error) {
    console.error('Error al obtener empresa:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT - Actualizar empresa
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    const { nombre, email, name, password } = await request.json()

    // Verificar que la empresa existe
    const empresa = await prisma.empresa.findUnique({
      where: { id },
      include: { user: true }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Actualizar en transacción
    const result = await prisma.$transaction(async (tx) => {
      // Actualizar datos del usuario
      const userUpdateData: any = {
        name: name || empresa.user.name
      }

      if (email && email !== empresa.user.email) {
        // Verificar si el nuevo email ya existe
        const existingUser = await tx.user.findUnique({
          where: { email }
        })
        if (existingUser) {
          throw new Error('El email ya está registrado')
        }
        userUpdateData.email = email
      }

      if (password) {
        userUpdateData.password = await bcrypt.hash(password, 12)
      }

      await tx.user.update({
        where: { id: empresa.userId },
        data: userUpdateData
      })

      // Actualizar datos de la empresa
      const updatedEmpresa = await tx.empresa.update({
        where: { id },
        data: {
          nombre: nombre || empresa.nombre
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              createdAt: true
            }
          },
          empleados: {
            select: {
              id: true
            }
          }
        }
      })

      return updatedEmpresa
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error al actualizar empresa:', error)
    if (error instanceof Error && error.message === 'El email ya está registrado') {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE - Eliminar empresa
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params

    // Verificar que la empresa existe
    const empresa = await prisma.empresa.findUnique({
      where: { id },
      include: {
        empleados: true
      }
    })

    if (!empresa) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    // Verificar si tiene empleados
    if (empresa.empleados.length > 0) {
      return NextResponse.json({ 
        error: 'No se puede eliminar la empresa porque tiene empleados asociados' 
      }, { status: 400 })
    }

    // Eliminar empresa y usuario en transacción
    await prisma.$transaction(async (tx) => {
      // Eliminar empresa (esto también eliminará el usuario por CASCADE)
      await tx.empresa.delete({
        where: { id }
      })
    })

    return NextResponse.json({ message: 'Empresa eliminada correctamente' })
  } catch (error) {
    console.error('Error al eliminar empresa:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
