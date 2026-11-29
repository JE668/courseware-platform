import { create } from 'zustand';
import { SimUnit } from '@courseware/core';
import axios from 'axios';

type ViewMode = 'teaching' | 'student';

interface ConsoleState {
  token: string | null;
  user: { id: string; name: string; role: string; subject?: string } | null;
  isAuthenticated: boolean;
  coursewares: SimUnit[];
  currentCourseware: SimUnit | null;
  currentRoom: { id: string; coursewareId: string } | null;
  roomId: string | null;
  params: Record<string, number>;
  camera: { position: [number, number, number]; target: [number, number, number] } | null;
  annotations: any[];
  replayBuffer: any[];
  isReplaying: boolean;
  replaySpeed: number;
  loading: boolean;
  viewMode: ViewMode;
  sidebarOpen: boolean;
  activeTab: 'params' | 'flow' | 'tools' | 'replay';
  setAuth: (token: string, user: any) => void;
  logout: () => void;
  login: (email: string, password: string) => Promise<void>;
  fetchCoursewares: () => Promise<void>;
  setCurrentCourseware: (cw: SimUnit) => void;
  setCourseware: (cw: SimUnit) => void;
  createRoom: (coursewareId: string) => Promise<string>;
  setCurrentRoom: (room: { id: string; coursewareId: string }) => void;
  setRoomId: (id: string) => void;
  setParams: (params: Record<string, number>) => void;
  updateParam: (key: string, value: number) => void;
  setCamera: (camera: any) => void;
  addAnnotation: (annotation: any) => void;
  setAnnotations: (annotations: any[]) => void;
  clearAnnotations: () => void;
  setReplayBuffer: (buffer: any[]) => void;
  addToReplayBuffer: (message: any) => void;
  setIsReplaying: (playing: boolean) => void;
  setReplaySpeed: (speed: number) => void;
  seekReplay: (timestamp: number) => void;
  clearReplay: () => void;
  setViewMode: (mode: ViewMode) => void;
  toggleSidebar: () => void;
  setActiveTab: (tab: 'params' | 'flow' | 'tools' | 'replay') => void;
  setLoading: (loading: boolean) => void;
  saveRoomParams: (roomId: string, params: Record<string, number>) => Promise<void>;
  saveCamera: (roomId: string, camera: any) => Promise<void>;
  saveAnnotation: (roomId: string, annotation: any) => Promise<void>;
  getReplay: (roomId: string) => Promise<any[]>;
}

const API_BASE = (import.meta as any).env?.VITE_API_BASE || '/api';

export const useConsoleStore = create<ConsoleState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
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
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    set({ token: null, user: null, isAuthenticated: false, currentCourseware: null, currentRoom: null, roomId: null, params: {}, camera: null, annotations: [], replayBuffer: [], isReplaying: false });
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
  fetchCoursewares: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_BASE}/courseware`);
      set({ coursewares: res.data });
    } finally {
      set({ loading: false });
    }
  },
  setCurrentCourseware: (courseware) => set({ currentCourseware: courseware, params: courseware.params?.reduce((acc, p) => ({ ...acc, [p.key]: p.default }), {}) || {} }),
  setCourseware: (courseware) => set({ currentCourseware: courseware, params: courseware.params?.reduce((acc, p) => ({ ...acc, [p.key]: p.default }), {}) || {} }),
  createRoom: async (coursewareId) => {
    const res = await axios.post(`${API_BASE}/rooms`, { coursewareId });
    const room = { id: res.data.id, coursewareId };
    get().setCurrentRoom(room);
    return res.data.id;
  },
  setCurrentRoom: (room) => set({ currentRoom: room, roomId: room.id }),
  setRoomId: (roomId) => set({ roomId }),
  setParams: (params) => set({ params }),
  updateParam: (key, value) => set(state => ({ params: { ...state.params, [key]: value } })),
  setCamera: (camera) => set({ camera }),
  addAnnotation: (annotation) => set(state => ({ annotations: [...state.annotations, { ...annotation, createdAt: Date.now() }] })),
  setAnnotations: (annotations) => set({ annotations }),
  clearAnnotations: () => set({ annotations: [] }),
  setReplayBuffer: (replayBuffer) => set({ replayBuffer }),
  addToReplayBuffer: (message) => set(state => ({ replayBuffer: [...state.replayBuffer, message] })),
  setIsReplaying: (isReplaying) => set({ isReplaying }),
  setReplaySpeed: (replaySpeed) => set({ replaySpeed }),
  seekReplay: () => { /* seek logic */ },
  clearReplay: () => set({ replayBuffer: [], isReplaying: false }),
  setViewMode: (viewMode) => set({ viewMode }),
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  setActiveTab: (activeTab) => set({ activeTab }),
  setLoading: (loading) => set({ loading }),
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
    } catch {}
  }
}