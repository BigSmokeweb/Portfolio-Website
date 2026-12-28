import { create } from 'zustand';
export type NoteFile = { id: string; name: string; text: string; modified: number; deleted?: number };
type Data = { files: NoteFile[]; current: string };
const key = 'os.documents.v1';
export function cleanName(name: string) {
  const base = name
    .trim()
    .replace(/\.txt$/i, '')
    .trim();
  if (!base || base.length > 120 || /[<>:"/\\|?*\x00-\x1f]/.test(base) || /[.]$/.test(base)) return '';
  return base + '.txt';
}
export function uniqueName(name: string, files: NoteFile[]) {
  const taken = new Set(files.filter((f) => !f.deleted).map((f) => f.name.toLowerCase()));
  let result = name;
  for (let i = 2; taken.has(result.toLowerCase()); i++) result = name.slice(0, -4) + ' (' + i + ').txt';
  return result;
}
export function initialData(welcome: string): Data {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (
      Array.isArray(data?.files) &&
      data.files.every(
        (f: NoteFile) =>
          typeof f.name === 'string' && typeof f.text === 'string' && typeof f.id === 'string',
      )
    )
      return data;
  } catch {
    /* Unavailable storage falls back to this session. */
  }
  return {
    current: 'welcome',
    files: [{ id: 'welcome', name: 'Welcome.txt', text: welcome, modified: Date.now() }],
  };
}
export function noteStore(welcome: string) {
  return create<
    Data & {
      saved: boolean;
      write: (data: Partial<Data>) => void;
      createFile: () => void;
      rename: (id: string, name: string) => string;
      trash: (id: string, restore?: boolean) => void;
    }
  >((set, get) => ({
    ...initialData(welcome),
    saved: true,
    write: (changes) => {
      const { files, current } = get();
      const data = { files, current, ...changes };
      let saved = true;
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        saved = false;
      }
      set({ ...data, saved });
    },
    createFile: () => {
      const { files, write } = get(),
        id = crypto.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
      write({
        current: id,
        files: [
          { id, name: uniqueName('Untitled.txt', files), text: '', modified: Date.now() },
          ...files,
        ],
      });
    },
    rename: (id, value) => {
      const { files, write } = get(),
        name = cleanName(value);
      if (!name) return 'Choose a valid file name of up to 120 characters.';
      if (files.some((f) => f.id !== id && !f.deleted && f.name.toLowerCase() === name.toLowerCase()))
        return 'That file name is in use.';
      write({ files: files.map((f) => (f.id === id ? { ...f, name } : f)) });
      return '';
    },
    trash: (id, restore = false) => {
      const state = get();
      const files = state.files.map((f) =>
        f.id !== id
          ? f
          : restore
            ? { ...f, deleted: undefined, name: uniqueName(f.name, state.files) }
            : { ...f, deleted: Date.now() },
      );
      const current =
        files.find((f) => f.id === state.current && !f.deleted)?.id ??
        files.find((f) => !f.deleted)?.id ??
        '';
      state.write({ files, current });
    },
  }));
}
