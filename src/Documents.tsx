import { useItemMenu } from './DesktopMenu';
import { useEffect, useRef, useState } from 'react';
import { Download, Plus, Save, Undo2, Trash2, FileText, FolderOpen, Pencil } from 'lucide-react';
import { noteStore, type NoteFile } from './note-files';
import { useOS } from './store';
import { welcomeNote } from './content';
import './documents.css';
export const documents = noteStore(useOS.getState().note ?? welcomeNote);
export function openNote(id?: string) {
  const store = documents.getState();
  if (id) store.write({ current: id });
  else store.createFile();
  useOS.getState().open('notes');
}
function download(file: NoteFile) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file.text], { type: 'text/plain' }));
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function Rename({ file, done }: { file: NoteFile; done: () => void }) {
  const [error, set] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.focus({ preventScroll: true });
    el.setSelectionRange(0, file.name.length - 4);
  }, [file.id]);
  return (
    <form
      className="edit-name"
      onSubmit={(e) => {
        e.preventDefault();
        const msg = documents.getState().rename(file.id, ref.current!.value);
        if (msg) set(msg);
        else done();
      }}
    >
      <input
        ref={ref}
        defaultValue={file.name}
        aria-label="File name"
        onKeyDown={(e) => {
          if (e.key === 'Escape') done();
        }}
      />
      <button>OK</button>
      <button type="button" onClick={done}>
        Cancel
      </button>
      {error && <small role="alert">{error}</small>}
    </form>
  );
}
export function NoteEditor() {
  const menu = useItemMenu();
  const { files, current, write, createFile, saved } = documents();
  const file = files.find((f) => f.id === current && !f.deleted);
  const [editing, setEditing] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
  }, [current]);
  useEffect(() => {
    setEditing('');
  }, [current]);
  const save = () => {
    write({});
    if (documents.getState().saved) useOS.getState().notify('Saved', file?.name + ' in Documents');
  };
  return (
    <div
      className="file-editor"
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.ctrlKey && e.key.toLowerCase() === 's' && file) {
          e.preventDefault();
          save();
        }
        if (e.key === 'F2' && file) {
          e.preventDefault();
          setEditing(file.id);
        }
      }}
    >
      <div className="doc-tools">
        <button onClick={createFile}>
          <Plus />
          New
        </button>
        <button onClick={save} disabled={!file}>
          <Save />
          Save
        </button>
        <button onClick={() => file && download(file)} disabled={!file}>
          <Download />
          Download
        </button>
        <button onClick={() => useOS.getState().open('explorer', 'documents')}>
          <FolderOpen />
          Documents
        </button>
      </div>
      {file ? (
        <>
          {editing === file.id ? (
            <Rename
              key={file.id}
              file={file}
              done={() => {
                setEditing('');
                field.current?.focus({ preventScroll: true });
              }}
            />
          ) : (
            <div
              className="file-picker"
              onContextMenu={(e) => {
                menu?.(e, {
                  name: file.name,
                  kind: 'Text document',
                  location: 'Documents',
                  open: () => field.current?.focus(),
                  label: 'Edit',
                  actions: {
                    Rename: () => setEditing(file.id),
                    Delete: () => documents.getState().trash(file.id),
                    Download: () => download(file),
                  },
                });
              }}
            >
              <select
                aria-label="Open note"
                value={current}
                onChange={(e) => write({ current: e.target.value })}
              >
                {files
                  .filter((f) => !f.deleted)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>
              <button title="Rename (F2)" onClick={() => setEditing(file.id)}>
                <Pencil />
              </button>
              <button title="Move to Recycle Bin" onClick={() => documents.getState().trash(file.id)}>
                <Trash2 />
              </button>
            </div>
          )}
          <textarea
            ref={field}
            aria-label="Notepad text"
            value={file.text}
            onChange={(e) =>
              write({
                files: files.map((f) =>
                  f.id === current ? { ...f, modified: Date.now(), text: e.target.value } : f,
                ),
              })
            }
          />
          <footer>
            {file.text.length} characters
            <span role="status">
              {saved ? 'Saved in this browser' : 'Storage unavailable · download a copy'}
            </span>
          </footer>
        </>
      ) : (
        <button onClick={createFile}>Create a new text file</button>
      )}
    </div>
  );
}
export function Documents({
  bin = false,
  query = '',
  sorted = false,
}: {
  bin?: boolean;
  query?: string;
  sorted?: boolean;
}) {
  const { files, trash, saved } = documents();
  const menu = useItemMenu();
  const [selected, select] = useState('');
  const list = useRef<HTMLDivElement>(null);
  function focus(id: string) {
    select(id);
    const el = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('.doc-file') ?? []).find(
      (el) => el.dataset.id === id,
    );
    el?.focus({ preventScroll: true });
    const host = el?.closest<HTMLElement>('.explorer-content,.app-bin .doc-list');
    if (host && el) {
      const a = host.getBoundingClientRect(),
        b = el.getBoundingClientRect();
      host.scrollTop +=
        ((Math.max(0, b.bottom - a.bottom) + Math.min(0, b.top - a.top)) * host.clientHeight) / a.height;
    }
  }
  function keys(e: React.KeyboardEvent) {
    if (editing || !rows.length || !(e.target as Element).matches('.doc-file')) return;
    const i = rows.findIndex((f) => f.id === selected);
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      e.stopPropagation();
      const step = ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1;
      focus(rows[Math.max(0, Math.min(i + step, rows.length - 1))].id);
    }
    if (i < 0 || bin) return;
    if (e.key === 'F2') {
      e.preventDefault();
      setEditing(selected);
    }
    if (e.key === 'Delete') {
      e.preventDefault();
      trash(selected);
      const next = rows[i + 1] ?? rows[i - 1];
      if (next) focus(next.id);
    }
  }
  const [editing, setEditing] = useState('');
  const rows = files.filter(
    (f) => !!f.deleted === bin && f.name.toLowerCase().includes(query.toLowerCase()),
  );
  if (sorted) rows.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div ref={list} className="doc-list" onKeyDown={keys}>
      {!saved && <p role="alert">Storage unavailable. Changes are kept in this session only.</p>}
      <header>
        {bin ? 'Recycle Bin' : 'Documents'}{' '}
        <span>
          {rows.length} {rows.length === 1 ? 'item' : 'items'}
        </span>
      </header>
      {rows.length ? (
        <>
          <div className="doc-row doc-head">
            <span>Name</span>
            <span>{bin ? 'Date deleted' : 'Date modified'}</span>
            <span>Actions</span>
          </div>
          {rows.map((f) => (
            <div
              key={f.id}
              className={'doc-row ' + (selected === f.id ? 'chosen' : '')}
              onContextMenu={(e) => {
                if (editing) return;
                select(f.id);
                menu?.(e, {
                  name: f.name,
                  kind: 'Text document',
                  description: new Blob([f.text]).size + ' bytes',
                  location: bin ? 'Recycle Bin' : 'Documents',
                  label: bin ? 'Restore' : 'Open',
                  open: () => (bin ? trash(f.id, true) : openNote(f.id)),
                  actions: bin
                    ? undefined
                    : {
                        Rename: () => setEditing(f.id),
                        Delete: () => trash(f.id),
                        Download: () => download(f),
                      },
                });
              }}
            >
              {editing === f.id ? (
                <Rename
                  file={f}
                  done={() => {
                    setEditing('');
                    requestAnimationFrame(() => focus(f.id));
                  }}
                />
              ) : (
                <>
                  <button
                    className="doc-file"
                    data-id={f.id}
                    onFocus={() => select(f.id)}
                    title={bin ? 'Restore ' + f.name : f.name}
                    onClick={() => (bin ? trash(f.id, true) : openNote(f.id))}
                  >
                    <FileText />
                    <span>{f.name}</span>
                  </button>
                  <time>
                    {new Date(f.deleted ?? f.modified).toLocaleString(undefined, {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </time>
                  <div>
                    {bin ? (
                      <button onClick={() => trash(f.id, true)}>
                        <Undo2 />
                        Restore
                      </button>
                    ) : (
                      <>
                        <button title="Rename" onClick={() => setEditing(f.id)}>
                          <Pencil />
                        </button>
                        <button title="Delete" onClick={() => trash(f.id)}>
                          <Trash2 />
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </>
      ) : (
        <p>
          {bin
            ? 'The Recycle Bin is empty.'
            : query
              ? 'No matching text files.'
              : 'Use New note to create a document.'}
        </p>
      )}
    </div>
  );
}
