import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/user/avatar - Obtener avatar del usuario
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Obtener el avatar del usuario
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        avatar: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    return NextResponse.json({ 
      avatar: user.avatar || 'dragon.jpg'
    })
  } catch (error) {
    console.error('Error al obtener avatar:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

// PUT /api/user/avatar - Actualizar avatar del usuario
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { avatar } = await request.json()

    if (!avatar) {
      return NextResponse.json({ error: 'Avatar es requerido' }, { status: 400 })
    }

    // Validar que el avatar existe en la carpeta de avatares
    const avataresDisponibles = [
      'dragon.jpg',
      'iguana.jpg', 
      'pat.jpg',
      'peresoso.jpg',
      'zorro.jpg',
      'zorro2.jpg',
      'zorro3.jpg',
      'zorro4.jpg'
    ]

    if (!avataresDisponibles.includes(avatar)) {
      return NextResponse.json({ error: 'Avatar no válido' }, { status: 400 })
    }

    // Actualizar el avatar del usuario
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { avatar },
      select: {
        id: true,
        avatar: true
      }
    })

    return NextResponse.json({ 
      success: true,
      avatar: user.avatar 
    })
  } catch (error) {
    console.error('Error al actualizar avatar:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
