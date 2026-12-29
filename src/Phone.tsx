import { useContext, useEffect, useRef, useState } from 'react';
import {
  BatteryFull,
  Briefcase,
  Signal,
  Search,
  House,
  Layers,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Lock,
  Power,
  X,
  Folder,
  NotebookPen,
  Globe,
  Settings,
  Calculator,
  Terminal,
  Trash2,
  FolderCode,
  UserRound,
  Mail,
  Award,
  GraduationCap,
  FileText,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { EnterScreen } from './Entrance';
import AppContent from './Apps';
import { FolderContent } from './Explorer';
import { Documents, documents, openNote } from './Documents';
import { Levels, useFeedback } from './DesktopFeedback';
import {
  matchesFolder,
  projectPath,
  searchProjects,
  profile,
  folderName,
  folders,
  type FolderId,
} from './content';
import { useOS, appNames, type AppId, type WindowState } from './store';
import { swipe } from './layout';

const names = { ...appNames, explorer: 'Files', notes: 'Notes', bin: 'Bin' };
type Tile = {
  id: AppId;
  folder?: FolderId;
  glyph: LucideIcon;
  color: string;
  label: string;
};
function app(id: AppId, glyph: LucideIcon, color: string): Tile {
  return { id, glyph, color, label: names[id] };
}
const dock = [
  app('explorer', Folder, '#2170ca'),
  app('notes', NotebookPen, '#ca7816'),
  app('browser', Globe, '#008683'),
  app('settings', Settings, '#57647b'),
];
const tools = [
  app('calculator', Calculator, '#6153c7'),
  app('terminal', Terminal, '#20334c'),
  app('bin', Trash2, '#6d536e'),
];
const symbols: Partial<Record<FolderId, [LucideIcon, string]>> = {
  about: [UserRound, '#b84b68'],
  projects: [FolderCode, '#5144ba'],
  experience: [Briefcase, '#396f79'],
  education: [GraduationCap, '#2b7397'],
  certificates: [Award, '#b4742e'],
  achievements: [Trophy, '#9151a4'],
  resume: [FileText, '#306bb2'],
  contact: [Mail, '#b84a3a'],
};
const portfolio = folders.map(({ name, id }): Tile => {
  const [glyph, color] = symbols[id] ?? [Folder, '#2170ca'];
  return { id: 'explorer', label: name, folder: id, glyph, color };
});
const firstPage = ['about', 'projects', 'experience', 'resume'];
const pages = [
  [
    ...portfolio.filter((t) => firstPage.includes(t.folder!)),
    ...tools,
    ...portfolio.filter((t) => t.folder === 'contact'),
  ],
  portfolio.filter((t) => t.folder !== 'contact' && !firstPage.includes(t.folder!)),
];
const all = [...dock, ...tools, ...portfolio];
function Badge({ tile }: { tile: Tile }) {
  return (
    <span className="ph-badge" style={{ backgroundColor: tile.color }}>
      <tile.glyph strokeWidth={1.7} />
    </span>
  );
}

function Files({ win }: { win: WindowState }) {
  const path = win.folder ?? 'home';
  const os = useOS();
  const root = ['home', 'pc', 'portfolio'].includes(path);
  return (
    <section className="ph-files" key={path}>
      {root ? (
        <>
          {['documents' as const, ...folders.map((f) => f.id)].map((id) => (
            <button key={id} onClick={() => os.open(win.id, id)}>
              <Folder />
              {folderName(id)}
              <ChevronRight />
            </button>
          ))}
        </>
      ) : (
        <>
          <button onClick={() => os.open(win.id, 'home')}>
            <ChevronLeft />
            All folders
          </button>
          {path === 'documents' ? (
            <>
              <button onClick={() => openNote()}>
                <NotebookPen />
                New note
              </button>
              <Documents />
            </>
          ) : (
            <FolderContent
              path={path}
              query=""
              notify={os.notify}
              navigate={(id) => os.open(win.id, id)}
            />
          )}
        </>
      )}
    </section>
  );
}
type Panel = 'controls' | 'search' | 'switcher' | null;
export default function Phone({ onShutdown }: { onShutdown: () => void }) {
  const os = useOS(),
    files = documents((s) => s.files);
  const [locked, lock] = useState(true),
    [panel, setPanel] = useState<Panel>(null),
    [page, setPage] = useState(0),
    [query, setQuery] = useState(''),
    [now, setNow] = useState(() => new Date());
  const host = useRef<HTMLElement>(null),
    start = useRef<{ x: number; y: number; zone: string } | null>(null);
  const enter = useContext(EnterScreen);
  useFeedback(host, true);
  useEffect(() => {
    const id = setInterval(
      () =>
        setNow((old) => {
          const next = new Date();
          return old.getMinutes() === next.getMinutes() ? old : next;
        }),
      1000,
    );
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!os.toast) return;
    const id = setTimeout(() => useOS.setState({ toast: null }), 3000);
    return () => clearTimeout(id);
  }, [os.toast]);
  const time = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const date = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  function unlock() {
    enter();
    lock(false);
  }
  function relock() {
    setPanel(null);
    useOS.setState({ toast: null });
    lock(true);
  }
  function home() {
    setPanel(null);
    useOS.setState((s) => ({
      active: null,
      toast: null,
      windows: s.windows.map((w) => ({ ...w, minimized: true })),
    }));
  }
  function show(p: Panel) {
    setQuery('');
    setPanel(p);
    if (p) useOS.setState({ toast: null });
    if (p === 'controls') useOS.setState({ unread: 0, toast: null });
  }
  function launch(t: Tile) {
    show(null);
    os.open(t.id, t.folder);
  }
  function tile(t: Tile) {
    return (
      <button key={t.label} aria-label={t.label} onClick={() => launch(t)}>
        <Badge tile={t} />
        <span>{t.label}</span>
      </button>
    );
  }
  const match = (s: string) => s.toLowerCase().includes(query.trim().toLowerCase());
  const projectResults = query.trim() ? searchProjects(query) : [];
  const social = (['github', 'linkedin'] as const).filter(
    (k) => profile[k] && match(k + ' ' + profile[k]),
  );
  const results = all.filter(
      (t) => match(t.label) || folders.some((f) => f.id === t.folder && matchesFolder(f, query)),
    ),
    notes = files.filter((f) => !f.deleted && match(f.name));
  const cancelTap = useRef(false);
  return (
    <main
      ref={host}
      className={'phone-shell ph-' + os.wallpaper}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !locked) panel ? show(null) : home();
      }}
      onClickCapture={(e) => {
        if (cancelTap.current && e.detail) {
          e.stopPropagation();
          e.preventDefault();
          return;
        }
        const el = (e.target as Element).closest('button');
        if (!el) return;
        const b = el.getBoundingClientRect(),
          r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--origin',
          (100 * (b.x + b.width / 2 - r.x)) / r.width +
            '% ' +
            (100 * (b.y + b.height / 2 - r.y)) / r.height +
            '%',
        );
      }}
      onPointerDown={(e) => {
        cancelTap.current = false;
        const z = (e.target as Element).closest<HTMLElement>('[data-swipe]');
        if (!z || !e.isPrimary) return;
        start.current = { x: e.clientX, y: e.clientY, zone: z.dataset.swipe! };
        (e.target as Element).setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => (start.current = null)}
      onPointerUp={(e) => {
        const a = start.current;
        start.current = null;
        if (!a) return;
        const dir = swipe(e.clientX - a.x, e.clientY - a.y);
        if (!dir) return;
        cancelTap.current = true;
        if (locked) {
          if (dir === 'up') unlock();
          return;
        }
        if (a.zone === 'nav' && dir === 'up') home();
        if (a.zone === 'status' && dir === 'down') show('controls');
        if (a.zone === 'grid') {
          if (dir === 'down') show('search');
          if (dir === 'left') setPage(1);
          if (dir === 'right') setPage(0);
        }
      }}
    >
      <div className="ph-wall" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {locked && (
        <section className="ph-lock" data-swipe="lock">
          <Lock />
          <div>
            <p>{date}</p>
            <strong>{time}</strong>
          </div>
          <button onClick={unlock}>
            <ChevronUp />
            Swipe up or tap to unlock
          </button>
          <button aria-label="Shut down" onClick={onShutdown}>
            <Power />
          </button>
        </section>
      )}
      <div className="ph-session" hidden={locked}>
        <header className="ph-status" data-swipe="status">
          <b>{time}</b>
          <button
            aria-label="Quick controls"
            onClick={() => show(panel === 'controls' ? null : 'controls')}
          >
            <Signal />
            {os.unread > 0 && <i />}
            <BatteryFull />
            <ChevronDown />
          </button>
        </header>
        <div className="ph-stage" inert={!!panel}>
          {!os.active && (
            <section className="ph-home" data-swipe="grid">
              <div className="ph-date">
                <span>{date}</span>
                <h1>{page ? 'Highlights' : 'Portfolio'}</h1>
              </div>
              <div className="ph-grid" key={page}>
                {pages[page].map(tile)}
              </div>
              <div className="ph-pages">
                {pages.map((_, i) => (
                  <button
                    key={i}
                    aria-label={'Page ' + (i + 1)}
                    aria-pressed={page === i}
                    onClick={() => setPage(i)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              <div className="ph-dock">{dock.map(tile)}</div>
            </section>
          )}
          {os.windows.map((w) => (
            <section key={w.id} hidden={w.id !== os.active} className={'phone-app app-' + w.id}>
              <header>
                {names[w.id]}
                <button aria-label={'Close ' + names[w.id]} onClick={() => os.close(w.id)}>
                  <X />
                </button>
              </header>
              <div className="ph-body">
                {w.id === 'explorer' || w.id === 'pc' ? (
                  <Files win={w} />
                ) : (
                  <AppContent win={w} onLock={relock} onShutdown={onShutdown} />
                )}
              </div>
            </section>
          ))}
        </div>
        {panel && (
          <section className="ph-panel" key={panel}>
            <header>
              {
                {
                  controls: 'Quick controls',
                  search: 'Search',
                  switcher: 'Open apps',
                }[panel]
              }
              <button onClick={() => show(null)} aria-label="Dismiss">
                <X />
              </button>
            </header>
            {panel === 'controls' ? (
              <>
                <Levels />
                <div className="ph-actions">
                  <button onClick={relock}>
                    <Lock />
                    Lock
                  </button>
                  <button onClick={onShutdown}>
                    <Power />
                    Shut down
                  </button>
                </div>
                <h3>Notifications</h3>
                {!os.notices.length && <p>No notifications</p>}
                {os.notices.map((n) => (
                  <button key={n.id} onClick={() => os.dismiss(n.id)}>
                    <span>
                      <b>{n.title}</b> {n.message}
                    </span>
                    <X />
                  </button>
                ))}
              </>
            ) : panel === 'search' ? (
              <>
                <input
                  autoFocus
                  type="search"
                  aria-label="Search apps, folders and notes"
                  placeholder="Apps, folders and notes"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {!projectResults.length && !social.length && !results.length && !notes.length && (
                  <p>No results</p>
                )}
                {results.map(tile)}
                {social.map((k) => (
                  <button
                    key={k}
                    onClick={() => window.open(profile[k], '_blank', 'noopener,noreferrer')}
                  >
                    <Globe />
                    {k === 'github' ? 'GitHub' : 'LinkedIn'}
                  </button>
                ))}
                {projectResults.map((p) => (
                  <button
                    key={p.repo}
                    onClick={() => {
                      show(null);
                      os.open('explorer', projectPath(p));
                    }}
                  >
                    <FolderCode />
                    {p.name}
                  </button>
                ))}
                {notes.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      show(null);
                      openNote(n.id);
                    }}
                  >
                    <FileText />
                    {n.name}
                  </button>
                ))}
              </>
            ) : (
              <>
                {!os.windows.length && <p>No open apps</p>}
                {[...os.windows]
                  .sort((a, b) => b.z - a.z)
                  .map((w) => (
                    <div className="ph-task" key={w.id}>
                      <button
                        onClick={() => {
                          show(null);
                          os.focus(w.id);
                        }}
                      >
                        <Badge tile={all.find((t) => t.id === w.id) ?? dock[0]} />
                        {names[w.id]}
                      </button>
                      <button aria-label={'Quit ' + names[w.id]} onClick={() => os.close(w.id)}>
                        <X />
                      </button>
                    </div>
                  ))}
              </>
            )}
          </section>
        )}
        <nav data-swipe="nav">
          <button
            aria-label="App switcher"
            onClick={() => show(panel === 'switcher' ? null : 'switcher')}
          >
            <Layers />
          </button>
          <button aria-label="Home" onClick={home}>
            <House />
          </button>
          <button aria-label="Search" onClick={() => show(panel === 'search' ? null : 'search')}>
            <Search />
          </button>
        </nav>
        {os.toast && (
          <button
            className="ph-toast"
            aria-live="polite"
            onClick={() => useOS.setState({ toast: null })}
          >
            {os.toast.title} · {os.toast.message}
          </button>
        )}
      </div>
      <div className="ph-dim" style={{ opacity: 1 - os.brightness / 100 }} />
    </main>
  );
}
