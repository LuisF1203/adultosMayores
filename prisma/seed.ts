import { PrismaClient } from '../app/generated/prisma'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Crear usuario admin inicial
  const hashedPassword = await bcrypt.hash('admin123', 12)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@adultosmayores.com' },
    update: {},
    create: {
      email: 'admin@adultosmayores.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'ADMIN',
    },
  })

  console.log('Usuario admin creado:', admin)

  // Crear una empresa de ejemplo
  const empresaUser = await prisma.user.upsert({
    where: { email: 'empresa@ejemplo.com' },
    update: {},
    create: {
      email: 'empresa@ejemplo.com',
      password: await bcrypt.hash('empresa123', 12),
      name: 'Empresa Ejemplo',
      role: 'EMPRESA',
    },
  })

  const empresa = await prisma.empresa.upsert({
    where: { userId: empresaUser.id },
    update: {},
    create: {
      nombre: 'Empresa Ejemplo S.A.',
      userId: empresaUser.id,
    },
  })

  console.log('Empresa creada:', empresa)

  // Crear un empleado de ejemplo
  const empleadoUser = await prisma.user.upsert({
    where: { email: 'empleado@ejemplo.com' },
    update: {},
    create: {
      email: 'empleado@ejemplo.com',
      password: await bcrypt.hash('empleado123', 12),
      name: 'Juan Pérez',
      role: 'EMPLEADO',
    },
  })

  const empleado = await prisma.empleado.upsert({
    where: { userId: empleadoUser.id },
    update: {},
    create: {
      userId: empleadoUser.id,
      empresaId: empresa.id,
    },
  })

  console.log('Empleado creado:', empleado)

  // Crear cursos de ejemplo
  const cursos = [
    {
      titulo: 'Excel Básico para Adultos Mayores',
      descripcion: 'Aprende las funciones básicas de Excel de manera sencilla y práctica. Ideal para principiantes.',
      contenido: '<h1>Excel Básico</h1><p>En este curso aprenderás...</p>',
      duracion: 120,
      nivel: 'Básico',
      creadoPor: admin.id
    },
    {
      titulo: 'Comunicación por Email Profesional',
      descripcion: 'Domina el arte de escribir emails profesionales y efectivos en el trabajo.',
      contenido: '<h1>Email Profesional</h1><p>En este curso aprenderás...</p>',
      duracion: 90,
      nivel: 'Intermedio',
      creadoPor: admin.id
    },
    {
      titulo: 'Uso de Videollamadas y Reuniones Virtuales',
      descripcion: 'Aprende a usar Zoom, Teams y otras plataformas para reuniones virtuales.',
      contenido: '<h1>Videollamadas</h1><p>En este curso aprenderás...</p>',
      duracion: 60,
      nivel: 'Básico',
      creadoPor: admin.id
    },
    {
      titulo: 'Gestión de Archivos en la Nube',
      descripcion: 'Organiza y gestiona tus archivos usando Google Drive, OneDrive y Dropbox.',
      contenido: '<h1>Archivos en la Nube</h1><p>En este curso aprenderás...</p>',
      duracion: 75,
      nivel: 'Intermedio',
      creadoPor: admin.id
    },
    {
      titulo: 'Seguridad Digital y Protección de Datos',
      descripcion: 'Protege tu información personal y empresarial en el mundo digital.',
      contenido: '<h1>Seguridad Digital</h1><p>En este curso aprenderás...</p>',
      duracion: 100,
      nivel: 'Avanzado',
      creadoPor: admin.id
    }
  ]

  for (const cursoData of cursos) {
    const curso = await prisma.curso.upsert({
      where: { 
        titulo_creadoPor: {
          titulo: cursoData.titulo,
          creadoPor: cursoData.creadoPor
        }
      },
      update: {},
      create: cursoData
    })
    console.log('Curso creado:', curso.titulo)
  }

  // Inscribir al empleado en algunos cursos
  const cursoExcel = await prisma.curso.findFirst({
    where: { titulo: 'Excel Básico para Adultos Mayores' }
  })

  const cursoEmail = await prisma.curso.findFirst({
    where: { titulo: 'Comunicación por Email Profesional' }
  })

  if (cursoExcel) {
    await prisma.inscripcionCurso.upsert({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoExcel.id
        }
      },
      update: {},
      create: {
        empleadoId: empleado.id,
        cursoId: cursoExcel.id,
        progreso: 30
      }
    })
    console.log('Empleado inscrito en Excel Básico')
  }

  if (cursoEmail) {
    await prisma.inscripcionCurso.upsert({
      where: {
        empleadoId_cursoId: {
          empleadoId: empleado.id,
          cursoId: cursoEmail.id
        }
      },
      update: {},
      create: {
        empleadoId: empleado.id,
        cursoId: cursoEmail.id,
        progreso: 0
      }
    })
    console.log('Empleado inscrito en Email Profesional')
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
