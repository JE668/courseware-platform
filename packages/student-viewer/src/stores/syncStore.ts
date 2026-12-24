import type { SyncMessage } from '@courseware/core/types';
import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface SyncState {
  connectionState: ConnectionState;
  socket: Socket | null;
  cameraSync: boolean;
  roomId: string | null;
  userId: string;
  userRole: 'teacher' | 'student';
  connect: () => void;
  disconnect: () => void;
  joinRoom: (roomId: string, role: 'teacher' | 'student', token?: string) => void;
  leaveRoom: () => void;
  sendMessage: (message: SyncMessage) => void;
  setCameraSync: (enabled: boolean) => void;
  onMessage: (handler: (message: SyncMessage) => void) => () => void;
  onRoomState: (handler: (state: any) => void) => () => void;
}

const messageHandlers = new Set<(message: SyncMessage) => void>();
const roomStateHandlers = new Set<(state: any) => void>();

export const useSyncStore = create<SyncState>((set, get) => ({
  connectionState: 'disconnected',
  socket: null,
  cameraSync: true,
  roomId: null,
  userId: `student-${Math.random().toString(36).slice(2, 9)}`,
  userRole: 'student',

  connect: () => {
    const { socket } = get();
    if (socket?.connected) return;

    set({ connectionState: 'connecting' });

    // 与 teacher-api 的 /ws 命名空间对齐；auth.token 走握手鉴权。
    // 学生端 token 来自 URL（教师分享的入房链接）或 localStorage。
    const wsBase = (import.meta.env?.VITE_WS_BASE as string | undefined) || window.location.origin;
    const token =
      new URLSearchParams(window.location.search).get('token') ||
      localStorage.getItem('courseware_token') ||
      undefined;
    const newSocket = io(wsBase + '/ws', {
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      set({ connectionState: 'connected', socket: newSocket });
      console.log('[Sync] Connected to server');

      // Rejoin room if we were in one
      const { roomId, userRole } = get();
      if (roomId) {
        newSocket.emit('join-room', { roomId, role: userRole, userId: get().userId });
      }
    });

    newSocket.on('disconnect', (reason) => {
      console.log('[Sync] Disconnected:', reason);
      set({ connectionState: 'disconnected' });
    });

    newSocket.on('connect_error', (error) => {
      console.error('[Sync] Connection error:', error);
      set({ connectionState: 'disconnected' });
    });

    newSocket.on('reconnect_attempt', () => {
      set({ connectionState: 'reconnecting' });
    });

    newSocket.on('reconnect', () => {
      set({ connectionState: 'connected' });
      const { roomId, userRole } = get();
      if (roomId) {
        newSocket.emit('join-room', { roomId, role: userRole, userId: get().userId });
      }
    });

    // Handle incoming sync messages
    newSocket.on('sync-message', (message: SyncMessage) => {
      messageHandlers.forEach((handler) => handler(message));
    });

    // 教师端参数/镜头/批注变更会广播 room-state，学生端据此跟随
    newSocket.on('room-state', (state: any) => {
      roomStateHandlers.forEach((handler) => handler(state));
    });

    set({ socket: newSocket });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connectionState: 'disconnected', roomId: null });
    }
  },

  joinRoom: (roomId: string, role: 'teacher' | 'student', token?: string) => {
    if (token) {
      // 学生免登录入房拿到的短时 token 持久化，重连时继续携带
      localStorage.setItem('courseware_token', token);
    }
    const { socket } = get();
    if (!socket?.connected) {
      console.warn('[Sync] Cannot join room: not connected');
      return;
    }

    socket.emit('join-room', { roomId, role, userId: get().userId });
    set({ roomId, userRole: role });
  },

  leaveRoom: () => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      socket.emit('leave-room', { roomId });
    }
    set({ roomId: null });
  },

  sendMessage: (message: SyncMessage) => {
    const { socket } = get();
    if (socket?.connected) {
      socket.emit('sync-message', message);
    }
  },

  setCameraSync: (enabled: boolean) => {
    set({ cameraSync: enabled });
  },

  onMessage: (handler: (message: SyncMessage) => void) => {
    messageHandlers.add(handler);
    return () => messageHandlers.delete(handler);
  },

  onRoomState: (handler: (state: any) => void) => {
    roomStateHandlers.add(handler);
    return () => roomStateHandlers.delete(handler);
  },
}));

// WebRTC DataChannel support for ultra-low latency
export function createWebRTCDataChannel(peerId: string, _onMessage: (data: any) => void) {
  // This would be implemented for production WebRTC support
  // For now, we use Socket.io as fallback
  console.log('[WebRTC] DataChannel creation requested for:', peerId);
  return null;
}
