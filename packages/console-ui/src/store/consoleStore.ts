import type { Annotation, CameraState, SimUnit, SyncMessage } from '@courseware/core/types';
import axios from 'axios';
import type { Socket } from 'socket.io-client';
import { io } from 'socket.io-client';
import { create } from 'zustand';

type ViewMode = 'teaching' | 'student';
type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

interface ConsoleState {
  token: string | null;
  user: { id: string; name: string; role: string; subject?: string } | null;
  isAuthenticated: boolean;
  setupNeeded: boolean;
  coursewares: SimUnit[];
  currentCourseware: SimUnit | null;
  currentRoom: { id: string; coursewareId: string } | null;
  roomId: string | null;
  params: Record<string, number>;
  camera: CameraState | null;
  annotations: Annotation[];
  replayBuffer: SyncMessage[];
  isReplaying: boolean;
  replaySpeed: number;
  loading: boolean;
  viewMode: ViewMode;
  sidebarOpen: boolean;
  activeTab: 'params' | 'flow' | 'tools' | 'replay';
  // Sync state
  connectionState: ConnectionState;
  socket: Socket | null;
  cameraSync: boolean;
  // Actions
  setAuth: (token: string, user: any) => void;
  logout: () => void;
  login: (email: string, password: string) => Promise<void>;
  checkSetupStatus: () => Promise<void>;
  setupFirstAdmin: (data: {
    email: string;
    password: string;
    name: string;
    subject?: string;
    grade?: number;
  }) => Promise<void>;
  fetchCoursewares: () => Promise<void>;
  setCurrentCourseware: (cw: SimUnit) => void;
  setCourseware: (cw: SimUnit) => void;
  backToCatalog: () => void;
  createRoom: (coursewareId: string) => Promise<string>;
  setCurrentRoom: (room: { id: string; coursewareId: string }) => void;
  setRoomId: (id: string) => void;
  setParams: (params: Record<string, number>) => void;
  updateParam: (key: string, value: number) => void;
  setCamera: (camera: CameraState) => void;
  addAnnotation: (annotation: Annotation) => void;
  setAnnotations: (annotations: Annotation[]) => void;
  clearAnnotations: () => void;
  setReplayBuffer: (buffer: SyncMessage[]) => void;
  addToReplayBuffer: (message: SyncMessage) => void;
  setIsReplaying: (playing: boolean) => void;
  setReplaySpeed: (speed: number) => void;
  seekReplay: (timestamp: number) => void;
  clearReplay: () => void;
  setViewMode: (mode: ViewMode) => void;
  toggleSidebar: () => void;
  setActiveTab: (tab: 'params' | 'flow' | 'tools' | 'replay') => void;
  setLoading: (loading: boolean) => void;
  // Real-time sync actions
  connectSocket: () => void;
  disconnectSocket: () => void;
  joinSyncRoom: (roomId: string) => void;
  leaveSyncRoom: () => void;
  broadcastParams: (params: Record<string, number>) => void;
  broadcastCamera: (camera: CameraState) => void;
  broadcastAnnotation: (annotation: Annotation) => void;
  broadcastMode: (mode: 'follow' | 'free') => void;
  requestSync: () => void;
  onSyncMessage: (handler: (message: SyncMessage) => void) => () => void;
  setCameraSync: (enabled: boolean) => void;
  saveRoomParams: (roomId: string, params: Record<string, number>) => Promise<void>;
  saveCamera: (roomId: string, camera: CameraState) => Promise<void>;
  saveAnnotation: (roomId: string, annotation: Annotation) => Promise<void>;
  getReplay: (roomId: string) => Promise<SyncMessage[]>;
}

const API_BASE = (import.meta as any).env?.VITE_API_BASE || '/api';
const WS_BASE = (import.meta as any).env?.VITE_WS_BASE || window.location.origin;

const messageHandlers = new Set<(message: SyncMessage) => void>();

export const useConsoleStore = create<ConsoleState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  setupNeeded: false,
  coursewares: [],
  currentCourseware: null,
  currentRoom: null,
  roomId: null,
  params: {},
  camera: null,
  annotations: [],
  replayBuffer: [],
  isReplaying: false,
  replaySpeed: 1,
  loading: false,
  viewMode: 'teaching',
  sidebarOpen: true,
  activeTab: 'params',
  // Sync state
  connectionState: 'disconnected',
  socket: null,
  cameraSync: true,

  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    set({ token, user, isAuthenticated: true });
    get().connectSocket();
  },
  logout: () => {
    get().disconnectSocket();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      currentCourseware: null,
      currentRoom: null,
      roomId: null,
      params: {},
      camera: null,
      annotations: [],
      replayBuffer: [],
      isReplaying: false,
      connectionState: 'disconnected',
      socket: null,
    });
  },
  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
      get().setAuth(res.data.accessToken, res.data.user);
    } finally {
      set({ loading: false });
    }
  },
  checkSetupStatus: async () => {
    try {
      const res = await axios.get(`${API_BASE}/auth/setup-status`);
      set({ setupNeeded: !!res.data?.needed });
    } catch {
      set({ setupNeeded: false });
    }
  },
  setupFirstAdmin: async (data) => {
    set({ loading: true });
    try {
      const res = await axios.post(`${API_BASE}/auth/setup-first`, data);
      set({ setupNeeded: false });
      get().setAuth(res.data.accessToken, res.data.user);
    } finally {
      set({ loading: false });
    }
  },
  fetchCoursewares: async () => {
    set({ loading: true });
    try {
      // 后端默认 limit=20 会截断，显式传大 limit 拿全量课件
      const res = await axios.get(`${API_BASE}/courseware`, { params: { limit: 500 } });
      set({ coursewares: res.data?.items ?? [] });
    } catch (err) {
      // 请求失败（401/500/网络）时把错误打出来，别静默吞成空列表
      console.error('fetchCoursewares 失败', err);
      set({ coursewares: [] });
    } finally {
      set({ loading: false });
    }
  },
  setCurrentCourseware: (courseware) => {
    set({
      currentCourseware: courseware,
      params: courseware.params?.reduce((acc, p) => ({ ...acc, [p.key]: p.default }), {}) || {},
    });
    // 直达模式：选完课件自动在后台建教室并进入主控台，免去手动"创建教室"一步
    const { createRoom } = get();
    createRoom(courseware.id).catch((err) => {
      console.error('自动创建教室失败', err);
    });
  },
  setCourseware: (courseware) =>
    set({
      currentCourseware: courseware,
      params: courseware.params?.reduce((acc, p) => ({ ...acc, [p.key]: p.default }), {}) || {},
    }),
  // 返回课件目录：清空当前课件和教室，App 会重新渲染回 CoursewareSelector
  backToCatalog: () => set({ currentCourseware: null, currentRoom: null, roomId: null }),
  createRoom: async (coursewareId) => {
    const res = await axios.post(`${API_BASE}/rooms`, { coursewareId });
    const room = { id: res.data.id, coursewareId };
    get().setCurrentRoom(room);
    return res.data.id;
  },
  setCurrentRoom: (room) => set({ currentRoom: room, roomId: room.id }),
  setRoomId: (roomId) => set({ roomId }),
  setParams: (params) => set({ params }),
  updateParam: (key, value) => set((state) => ({ params: { ...state.params, [key]: value } })),
  setCamera: (camera) => set({ camera }),
  addAnnotation: (annotation) =>
    set((state) => ({
      annotations: [...state.annotations, { ...annotation, createdAt: Date.now() }],
    })),
  setAnnotations: (annotations) => set({ annotations }),
  clearAnnotations: () => set({ annotations: [] }),
  setReplayBuffer: (replayBuffer) => set({ replayBuffer }),
  addToReplayBuffer: (message) =>
    set((state) => ({ replayBuffer: [...state.replayBuffer, message] })),
  setIsReplaying: (isReplaying) => set({ isReplaying }),
  setReplaySpeed: (replaySpeed) => set({ replaySpeed }),
  seekReplay: () => {
    /* seek logic */
  },
  clearReplay: () => set({ replayBuffer: [], isReplaying: false }),
  setViewMode: (viewMode) => set({ viewMode }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setLoading: (loading) => set({ loading }),

  // Real-time sync actions
  connectSocket: () => {
    const { socket, token } = get();
    if (socket?.connected) return;

    set({ connectionState: 'connecting' });

    const newSocket = io(`${WS_BASE}/ws`, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('[Console Sync] Connected to server');
      set({ connectionState: 'connected', socket: newSocket });

      const { roomId } = get();
      if (roomId) {
        const { user } = get();
        if (user) {
          newSocket.emit('join-room', { roomId, role: 'teacher', userId: user.id });
        }
      }
    });

    newSocket.on('disconnect', (reason: string) => {
      console.log('[Console Sync] Disconnected:', reason);
      set({ connectionState: 'disconnected' });
    });

    newSocket.on('connect_error', (error: Error) => {
      console.error('[Console Sync] Connection error:', error);
      set({ connectionState: 'disconnected' });
    });

    newSocket.on('reconnect_attempt', () => {
      set({ connectionState: 'reconnecting' });
    });

    newSocket.on('reconnect', () => {
      set({ connectionState: 'connected' });
      const { roomId, user } = get();
      if (roomId && user) {
        newSocket.emit('join-room', { roomId, role: 'teacher', userId: user.id });
      }
    });

    newSocket.on('sync-message', (message: SyncMessage) => {
      const { type, payload } = message;
      const p = payload as Record<string, unknown>;

      if (type === 'params' && p.params) {
        set({ params: p.params as Record<string, number> });
      } else if (type === 'camera' && p.camera) {
        set({ camera: p.camera as CameraState });
      } else if (type === 'annotation' && p.annotation) {
        set((state) => ({ annotations: [...state.annotations, p.annotation as Annotation] }));
      } else if (type === 'mode' && p.mode) {
        // Handle mode change if needed
      }

      get().addToReplayBuffer(message);
      messageHandlers.forEach((handler) => handler(message));
    });

    newSocket.on('room-state', (state: any) => {
      if (state) {
        set({
          params: state.currentParams || {},
          camera: state.cameraState || null,
          annotations: state.annotations || [],
        });
      }
    });

    newSocket.on('user-joined', (data: any) => {
      console.log('[Console Sync] User joined:', data);
    });

    newSocket.on('user-left', (data: any) => {
      console.log('[Console Sync] User left:', data);
    });

    newSocket.on('error', (error: Error) => {
      console.error('[Console Sync] Error:', error);
    });

    set({ socket: newSocket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connectionState: 'disconnected', roomId: null });
    }
  },

  joinSyncRoom: (roomId: string) => {
    const { socket, user } = get();
    if (!socket?.connected || !user) {
      console.warn('[Console Sync] Cannot join room: not connected or no user');
      return;
    }

    socket.emit('join-room', { roomId, role: 'teacher', userId: user.id });
    set({ roomId });
  },

  leaveSyncRoom: () => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      socket.emit('leave-room', { roomId });
    }
    set({ roomId: null });
  },

  broadcastParams: (params: Record<string, number>) => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      const message: SyncMessage = {
        type: 'params',
        payload: { params },
        timestamp: Date.now(),
        sequence: get().replayBuffer.length,
        senderId: get().user?.id || '',
        roomId,
      };
      socket.emit('sync-message', message);
      get().saveRoomParams(roomId, params);
    }
  },

  broadcastCamera: (camera: CameraState) => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      const message: SyncMessage = {
        type: 'camera',
        payload: { camera },
        timestamp: Date.now(),
        sequence: get().replayBuffer.length,
        senderId: get().user?.id || '',
        roomId,
      };
      socket.emit('sync-message', message);
      get().saveCamera(roomId, camera);
    }
  },

  broadcastAnnotation: (annotation: Annotation) => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      const message: SyncMessage = {
        type: 'annotation',
        payload: { annotation },
        timestamp: Date.now(),
        sequence: get().replayBuffer.length,
        senderId: get().user?.id || '',
        roomId,
      };
      socket.emit('sync-message', message);
      get().saveAnnotation(roomId, annotation);
    }
  },

  broadcastMode: (mode: 'follow' | 'free') => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      const message: SyncMessage = {
        type: 'mode',
        payload: { mode },
        timestamp: Date.now(),
        sequence: get().replayBuffer.length,
        senderId: get().user?.id || '',
        roomId,
      };
      socket.emit('sync-message', message);
    }
  },

  requestSync: () => {
    const { socket, roomId } = get();
    if (socket?.connected && roomId) {
      socket.emit('request-sync', { roomId });
    }
  },

  setCameraSync: (enabled: boolean) => {
    set({ cameraSync: enabled });
  },

  onSyncMessage: (handler: (message: SyncMessage) => void) => {
    messageHandlers.add(handler);
    return () => messageHandlers.delete(handler);
  },

  // HTTP fallback for persistence
  saveRoomParams: async (roomId, params) => {
    await axios.put(`${API_BASE}/rooms/${roomId}/params`, { params });
  },
  saveCamera: async (roomId, camera) => {
    await axios.put(`${API_BASE}/rooms/${roomId}/camera`, { camera });
  },
  saveAnnotation: async (roomId, annotation) => {
    await axios.post(`${API_BASE}/rooms/${roomId}/annotations`, annotation);
  },
  getReplay: async (roomId) => {
    const res = await axios.get(`${API_BASE}/rooms/${roomId}/replay`);
    return res.data;
  },
}));

if (typeof window !== 'undefined') {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      useConsoleStore.getState().setAuth(token, user);
    } catch {
      // token/user 解析失败时静默忽略，用户会重新登录
    }
  }
}
