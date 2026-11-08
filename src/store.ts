import { create } from 'zustand';
import type { FolderId } from './content';

export type AppId = 'pc' | 'explorer' | 'terminal' | 'notes' | 'settings' | 'calculator' | 'browser' | 'bin';
export type Wallpaper = 'violet' | 'midnight' | 'blue';
export type WindowState = { id: AppId; x: number; y: number; width: number; height: number; z: number; minimized: boolean; maximized: boolean; folder?: FolderId; navigation?: number };
export type Toast = { id: number; title: string; message: string };
export const appNames: Record<AppId, string> = { pc: 'This PC', explorer: 'File Explorer', terminal: 'Terminal', notes: 'Notepad', settings: 'Settings', calculator: 'Calculator', browser: 'Browser', bin: 'Recycle Bin' };

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
}
export const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable in private mode. */ } };
type OSStore = {
  windows: WindowState[]; active: AppId | null; nextZ: number;
  wallpaper: Wallpaper; reducedMotion: boolean; sound: boolean; note: string | null;
  toast: Toast | null;
  open: (id: AppId, folder?: FolderId) => void;
  close: (id: AppId) => void; focus: (id: AppId) => void;
  minimize: (id: AppId) => void; maximize: (id: AppId) => void;
  patch: (id: AppId, patch: Partial<WindowState>) => void;
  notify: (title: string, message: string) => void;
  setWallpaper: (value: Wallpaper) => void;
  setMotion: (value: boolean) => void; setSound: (value: boolean) => void;
  setNote: (value: string) => void;
};
export const useOS = create<OSStore>((set, get) => ({
  windows: [], active: null, nextZ: 10,
  wallpaper: read<Wallpaper>('os.wallpaper', 'violet'),
  reducedMotion: read('os.motion', window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  sound: read('os.sound', false), note: read<string | null>('os.note', null), toast: null,
  open: (id, folder) => set(s => {
    const existing = s.windows.find(w => w.id === id);
    if (existing) return { active: id, nextZ: s.nextZ + 1, windows: s.windows.map(w => w.id === id ? { ...w, minimized: false, z: s.nextZ, ...(folder ? {folder,navigation:(w.navigation??0)+1} : {}) } : w) };
    const width = Math.min(id === 'calculator' ? 360 : id === 'terminal' ? 650 : id === 'notes' ? 600 : 940, window.innerWidth - 40);
    const height = Math.min(id === 'calculator' ? 550 : id === 'terminal' ? 440 : id === 'pc' || id === 'explorer' ? 680 : 590, window.innerHeight - 132);
    const offset = s.windows.length * 27;
    return { active: id, nextZ: s.nextZ + 1, windows: [...s.windows, { id, x: Math.max(14, Math.min(window.innerWidth-width-20,(window.innerWidth - width) / 2 - 45 + offset)), y: Math.max(14, Math.min(window.innerHeight-height-94,(window.innerHeight - height) / 2 - 32 + offset)), width, height, z: s.nextZ, minimized: false, maximized: false, folder: folder ?? (id === 'pc' ? 'pc' : 'home'), navigation:0 }] };
  }),
  close: id => set(s => { const windows = s.windows.filter(w => w.id !== id); return { windows, active: windows.filter(w => !w.minimized).sort((a,b) => b.z - a.z)[0]?.id ?? null }; }),
  focus: id => set(s => ({ active: id, nextZ: s.nextZ + 1, windows: s.windows.map(w => w.id === id ? { ...w, z: s.nextZ, minimized: false } : w) })),
  minimize: id => set(s => ({ active: s.windows.filter(w => w.id !== id && !w.minimized).sort((a,b) => b.z-a.z)[0]?.id ?? null, windows: s.windows.map(w => w.id === id ? { ...w, minimized: true } : w) })),
  maximize: id => { get().focus(id); set(s => ({windows: s.windows.map(w => w.id === id ? {...w, maximized: !w.maximized} : w)})); },
  patch: (id, patch) => set(s => ({windows: s.windows.map(w => w.id === id ? {...w, ...patch} : w)})),
  notify: (title, message) => set({toast: {id: Date.now(), title, message}}),
  setWallpaper: wallpaper => { save('os.wallpaper', wallpaper); set({wallpaper}); },
  setMotion: reducedMotion => { save('os.motion', reducedMotion); set({reducedMotion}); },
  setSound: sound => { save('os.sound', sound); set({sound}); },
  setNote: note => { save('os.note', note); set({note}); },
}));
