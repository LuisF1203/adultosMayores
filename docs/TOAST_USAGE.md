# Uso de Toasts con shadcn/ui

Este proyecto utiliza Sonner (shadcn/ui) para mostrar notificaciones toast elegantes y consistentes.

## Configuración

El Toaster ya está configurado en `app/layout.tsx` y el hook personalizado está disponible en `lib/use-toast.ts`.

## Uso Básico

```tsx
import { useToast } from '@/lib/use-toast'

function MyComponent() {
  const toast = useToast()

  const handleAction = () => {
    // Mostrar toast de éxito
    toast.success('Operación exitosa', 'Los datos se guardaron correctamente')
    
    // Mostrar toast de error
    toast.error('Error', 'No se pudo completar la operación')
    
    // Mostrar toast de advertencia
    toast.warning('Advertencia', 'Revisa los datos ingresados')
    
    // Mostrar toast informativo
    toast.info('Información', 'Proceso completado')
  }
}
```

## Tipos de Toast

### 1. Success (Éxito)
```tsx
toast.success('Título', 'Descripción opcional')
```

### 2. Error (Error)
```tsx
toast.error('Título', 'Descripción opcional')
```

### 3. Warning (Advertencia)
```tsx
toast.warning('Título', 'Descripción opcional')
```

### 4. Info (Información)
```tsx
toast.info('Título', 'Descripción opcional')
```

### 5. Loading (Carga)
```tsx
const loadingToast = toast.loading('Cargando...', 'Procesando datos')
// Para cerrar el toast de carga
toast.dismiss(loadingToast)
```

## Uso Avanzado

### Toast con Promise
```tsx
const handleAsyncAction = async () => {
  const promise = fetch('/api/data')
  
  toast.promise(promise, {
    loading: 'Cargando datos...',
    success: 'Datos cargados exitosamente',
    error: 'Error al cargar los datos'
  })
}
```

### Toast con Promise Personalizado
```tsx
const handleCreateUser = async () => {
  const promise = createUser(userData)
  
  toast.promise(promise, {
    loading: 'Creando usuario...',
    success: (data) => `Usuario ${data.name} creado exitosamente`,
    error: (error) => `Error: ${error.message}`
  })
}
```

## Ejemplos de Uso en la Aplicación

### En Formularios
```tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  
  const loadingToast = toast.loading('Guardando...', 'Procesando formulario')
  
  try {
    const response = await fetch('/api/endpoint', {
      method: 'POST',
      body: JSON.stringify(data)
    })
    
    if (response.ok) {
      toast.dismiss(loadingToast)
      toast.success('Guardado exitoso', 'Los datos se guardaron correctamente')
    } else {
      const error = await response.json()
      toast.dismiss(loadingToast)
      toast.error('Error al guardar', error.message)
    }
  } catch (error) {
    toast.dismiss(loadingToast)
    toast.error('Error de conexión', 'No se pudo conectar con el servidor')
  }
}
```

### En Operaciones CRUD
```tsx
const handleDelete = async (id: string) => {
  if (!confirm('¿Estás seguro?')) return
  
  const loadingToast = toast.loading('Eliminando...', 'Procesando eliminación')
  
  try {
    await deleteItem(id)
    toast.dismiss(loadingToast)
    toast.success('Eliminado', 'El elemento se eliminó correctamente')
  } catch (error) {
    toast.dismiss(loadingToast)
    toast.error('Error', 'No se pudo eliminar el elemento')
  }
}
```

## Características

- **Duración automática**: Los toasts se cierran automáticamente después de 4-5 segundos
- **Iconos personalizados**: Cada tipo de toast tiene su propio icono
- **Tema consistente**: Se adapta al tema de la aplicación
- **Posicionamiento**: Aparecen en la esquina superior derecha
- **Accesibilidad**: Compatible con lectores de pantalla
- **Animaciones suaves**: Transiciones elegantes de entrada y salida

## Mejores Prácticas

1. **Usa títulos descriptivos**: "Usuario creado" en lugar de "Éxito"
2. **Incluye descripciones útiles**: Información adicional relevante
3. **Maneja estados de carga**: Usa `toast.loading()` para operaciones asíncronas
4. **Diferencia tipos de error**: Errores de validación vs errores de servidor
5. **No abuses**: No muestres toasts para cada acción pequeña
6. **Sé consistente**: Usa el mismo estilo de mensajes en toda la app
