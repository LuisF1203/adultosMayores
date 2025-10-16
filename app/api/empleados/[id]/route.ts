import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

// GET - Obtener empleado por ID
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

    const empleado = await prisma.empleado.findUnique({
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
        empresa: {
          select: {
            id: true,
            nombre: true
          }
        }
      }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    return NextResponse.json(empleado)
  } catch (error) {
    console.error('Error al obtener empleado:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT - Actualizar empleado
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
    const { name, email, empresaId, password } = await request.json()

    // Verificar que el empleado existe
    const empleado = await prisma.empleado.findUnique({
      where: { id },
      include: { user: true }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Si se cambia la empresa, verificar que existe
    if (empresaId && empresaId !== empleado.empresaId) {
      const empresa = await prisma.empresa.findUnique({
        where: { id: empresaId }
      })

      if (!empresa) {
        return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 400 })
      }
    }

    // Actualizar en transacción
    const result = await prisma.$transaction(async (tx) => {
      // Actualizar datos del usuario
      const userUpdateData: any = {
        name: name || empleado.user.name
      }

      if (email && email !== empleado.user.email) {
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
        where: { id: empleado.userId },
        data: userUpdateData
      })

      // Actualizar datos del empleado
      const updatedEmpleado = await tx.empleado.update({
        where: { id },
        data: {
          empresaId: empresaId || empleado.empresaId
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
          empresa: {
            select: {
              id: true,
              nombre: true
            }
          }
        }
      })

      return updatedEmpleado
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error al actualizar empleado:', error)
    if (error instanceof Error && error.message === 'El email ya está registrado') {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// DELETE - Eliminar empleado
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

    // Verificar que el empleado existe
    const empleado = await prisma.empleado.findUnique({
      where: { id }
    })

    if (!empleado) {
      return NextResponse.json({ error: 'Empleado no encontrado' }, { status: 404 })
    }

    // Eliminar empleado y usuario en transacción
    await prisma.$transaction(async (tx) => {
      // Eliminar empleado (esto también eliminará el usuario por CASCADE)
      await tx.empleado.delete({
        where: { id }
      })
    })

    return NextResponse.json({ message: 'Empleado eliminado correctamente' })
  } catch (error) {
    console.error('Error al eliminar empleado:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
