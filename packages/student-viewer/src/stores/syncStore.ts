import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'
import { SyncMessage } from '@courseware/core/types'

type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

interface SyncState {
  connectionState: ConnectionState
  socket: Socket | null
  cameraSync: boolean
  roomId: string | null
  userId: string
  userRole: 'teacher' | 'student'
  connect: () => void
  disconnect: () => void
  joinRoom: (roomId: string, role: 'teacher' | 'student') => void
  leaveRoom: () => void
  sendMessage: (message: SyncMessage) => void
  setCameraSync: (enabled: boolean) => void
  onMessage: (handler: (message: SyncMessage) => void) => () => void
}

const messageHandlers = new Set<(message: SyncMessage) => void>()

export const useSyncStore = create<SyncState>((set, get) => ({
  connectionState: 'disconnected',
  socket: null,
  cameraSync: true,
  roomId: null,
  userId: `student-${Math.random().toString(36).slice(2, 9)}`,
  userRole: 'student',

  connect: () => {
    const { socket } = get()
    if (socket?.connected) return

    set({ connectionState: 'connecting' })

    // In production, use environment variable for API URL
    const newSocket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })

    newSocket.on('connect', () => {
      set({ connectionState: 'connected', socket: newSocket })
      console.log('[Sync] Connected to server')
      
      // Rejoin room if we were in one
      const { roomId, userRole } = get()
      if (roomId) {
        newSocket.emit('join-room', { roomId, role: userRole, userId: get().userId })
      }
    })

    newSocket.on('disconnect', (reason) => {
      console.log('[Sync] Disconnected:', reason)
      set({ connectionState: 'disconnected' })
    })

    newSocket.on('connect_error', (error) => {
      console.error('[Sync] Connection error:', error)
      set({ connectionState: 'disconnected' })
    })

    newSocket.on('reconnect_attempt', () => {
      set({ connectionState: 'reconnecting' })
    })

    newSocket.on('reconnect', () => {
      set({ connectionState: 'connected' })
      const { roomId, userRole } = get()
      if (roomId) {
        newSocket.emit('join-room', { roomId, role: userRole, userId: get().userId })
      }
    })

    // Handle incoming sync messages
    newSocket.on('sync-message', (message: SyncMessage) => {
      messageHandlers.forEach(handler => handler(message))
    })

    set({ socket: newSocket })
  },

  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, connectionState: 'disconnected', roomId: null })
    }
  },

  joinRoom: (roomId: string, role: 'teacher' | 'student') => {
    const { socket } = get()
    if (!socket?.connected) {
      console.warn('[Sync] Cannot join room: not connected')
      return
    }
    
    socket.emit('join-room', { roomId, role, userId: get().userId })
    set({ roomId, userRole: role })
  },

  leaveRoom: () => {
    const { socket, roomId } = get()
    if (socket?.connected && roomId) {
      socket.emit('leave-room', { roomId })
    }
    set({ roomId: null })
  },

  sendMessage: (message: SyncMessage) => {
    const { socket } = get()
    if (socket?.connected) {
      socket.emit('sync-message', message)
    }
  },

  setCameraSync: (enabled: boolean) => {
    set({ cameraSync: enabled })
  },

  onMessage: (handler: (message: SyncMessage) => void) => {
    messageHandlers.add(handler)
    return () => messageHandlers.delete(handler)
  },
}))

// WebRTC DataChannel support for ultra-low latency
export function createWebRTCDataChannel(peerId: string, onMessage: (data: any) => void) {
  // This would be implemented for production WebRTC support
  // For now, we use Socket.io as fallback
  console.log('[WebRTC] DataChannel creation requested for:', peerId)
  return null
}
