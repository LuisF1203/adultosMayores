import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export function useUserAvatar() {
  const { data: session } = useSession()
  const [avatar, setAvatar] = useState<string>('dragon.jpg')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUserAvatar = async () => {
      if (!session?.user?.id) {
        setIsLoading(false)
        return
      }

      try {
        // Obtener el avatar actual del usuario desde la base de datos
        const response = await fetch('/api/user/avatar')
        if (response.ok) {
          const data = await response.json()
          setAvatar(data.avatar || 'dragon.jpg')
        }
      } catch (error) {
        console.error('Error fetching user avatar:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserAvatar()
  }, [session?.user?.id])

  const updateAvatar = async (newAvatar: string) => {
    try {
      const response = await fetch('/api/user/avatar', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ avatar: newAvatar }),
      })

      if (response.ok) {
        setAvatar(newAvatar)
        return true
      }
      return false
    } catch (error) {
      console.error('Error updating avatar:', error)
      return false
    }
  }

  return {
    avatar,
    updateAvatar,
    isLoading
  }
}
