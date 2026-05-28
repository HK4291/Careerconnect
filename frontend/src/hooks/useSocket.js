// useSocket.js
import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import useAuthStore from '../store/authStore'

let socketInstance = null

export function useSocket() {
  const { token, isAuthenticated } = useAuthStore()
  const socketRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated || !token) return

    if (!socketInstance) {
      socketInstance = io(import.meta.env.VITE_API_URL?.replace('/api', '') || '', {
        auth: { token },
        transports: ['websocket'],
        reconnectionAttempts: 5,
      })
    }

    socketRef.current = socketInstance

    return () => {
      // Don't disconnect on unmount — keep singleton alive
    }
  }, [isAuthenticated, token])

  return socketRef.current
}
