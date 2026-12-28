import Phone from './Phone';
import { useLongPress } from './useLongPress';
import { rememberLaunch } from './window-motion';
import { documents, openNote } from './Documents';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BatteryFull,
  Bell,
  Check,
  ChevronRight,
  LockKeyhole,
  Moon,
  Power,
  Search,
  Settings,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { DesktopIcons, useWide } from './DesktopIcons';
import { DesktopMenu, MenuContext, useMenus, type Arrange } from './DesktopMenu';
import { startKeys, useTaskbarTools, useWindowTransitions } from './TaskbarTools';
import { NotificationCentre, useFeedback, Levels } from './DesktopFeedback';
import Entrance from './Entrance';
import Wallpaper from './Wallpaper';
import AppWindow from './Window';
import AppContent from './Apps';
import Icon, { OSMark } from './Icon';
import { appNames, useOS, type AppId } from './store';
import { folders, profile, projectPath, searchProjects } from './content';
import './desktop-native.css';

type Mode = 'running' | 'shutdown' | 'lock';
type Panel = 'start' | 'search' | 'system' | 'calendar' | 'notices' | null;
const pinned: AppId[] = ['explorer', 'browser', 'terminal', 'notes', 'calculator', 'settings'];
const shortcuts: { id: AppId | 'github' | 'linkedin' | 'projects'; name: string }[] = [
  { id: 'pc', name: 'This PC' },
  { id: 'explorer', name: 'File Explorer' },
  { id: 'bin', name: 'Recycle Bin' },
  { id: 'terminal', name: 'Terminal' },
  { id: 'notes', name: 'Notepad' },
  { id: 'projects', name: 'Projects' },
  { id: 'github', name: 'GitHub' },
  { id: 'linkedin', name: 'LinkedIn' },
];

export default function App() {
  const [mode, setMode] = useState<Mode>('running');
  const reduced = useOS((s) => s.reducedMotion);
  const wide = useWide();
  const shutdown = () => setMode('shutdown');
  return (
    <div className={reduced ? 'reduce-motion' : ''}>
      <Entrance
        locked={mode === 'lock'}
        shuttingDown={mode === 'shutdown'}
        onShutdown={shutdown}
        onEnter={() => setMode('running')}
        onReset={() => {
          useOS.setState({ windows: [], active: null, toast: null, notices: [], unread: 0, nextZ: 10 });
          setMode('running');
        }}
      >
        {!wide && mode === 'running' ? (
          <Phone onShutdown={shutdown} />
        ) : (
          mode !== 'shutdown' && <Desktop onLock={() => setMode('lock')} onShutdown={shutdown} />
        )}
      </Entrance>
    </div>
  );
}

function Desktop({ onLock, onShutdown }: { onLock: () => void; onShutdown: () => void }) {
  const wide = useWide();
  const menus = useMenus();
  const host = useRef<HTMLElement>(null);
  useLongPress(host, wide);
  const tasks = useTaskbarTools(wide);
  useWindowTransitions(host, wide);
  useFeedback(host, wide);
  const brightness = useOS((s) => s.brightness);
  const unread = useOS((s) => s.unread);
  const showAll = () => {
    const allMin = windows.every((w) => w.minimized);
    const top = [...windows].sort((a, b) => b.z - a.z)[0];
    useOS.setState({
      active: allMin ? (top?.id ?? null) : null,
      windows: windows.map((w) => ({ ...w, minimized: !allMin })),
    });
    setPanel(null);
  };
  const [size, resize] = useState(43);
  const [action, arrange] = useState<{ type: Arrange } | null>(null);
  const windows = useOS((s) => s.windows),
    active = useOS((s) => s.active),
    wallpaper = useOS((s) => s.wallpaper),
    open = useOS((s) => s.open),
    notify = useOS((s) => s.notify),
    toast = useOS((s) => s.toast);
  const [panel, setPanel] = useState<Panel>(null),
    [query, setQuery] = useState(''),
    [selected, setSelected] = useState<string | null>(null),
    [now, setNow] = useState(new Date());
  useEffect(() => {
    if (wide && panel === 'notices' && toast) useOS.setState({ toast: null, unread: 0 });
  }, [panel, wide, toast]);
  const [context, setContext] = useState<{ x: number; y: number } | null>(null);
  const taskbarStrip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = taskbarStrip.current;
    if (!strip) return;
    const reveal = () => {
      const button = strip.querySelector<HTMLElement>('.taskbar-app.active');
      if (button && strip.scrollWidth > strip.clientWidth)
        strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [active]);
  useEffect(() => {
    if (!wide) return;
    const arrows = (e: KeyboardEvent) => {
      const field = host.current?.querySelector<HTMLElement>('.icon-field');
      if (
        !field ||
        field.closest('[inert]') ||
        e.target !== document.body ||
        panel ||
        active ||
        !e.key.startsWith('Arrow')
      )
        return;
      e.preventDefault();
      field.querySelector('button')?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', arrows);
    return () => window.removeEventListener('keydown', arrows);
  }, [wide, active, panel]);
  const searchField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useOS.setState({ toast: null }), 6500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanel(null);
        setContext(null);
      }
      if (e.ctrlKey && e.key === ' ' && !taskbarStrip.current?.closest('[inert]')) {
        e.preventDefault();
        setPanel((p) => (p === 'search' ? null : 'search'));
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (panel === 'search' || (wide && panel === 'start'))
      searchField.current?.focus({ preventScroll: true });
  }, [panel, wide]);
  const launch = (id: AppId | 'github' | 'linkedin' | 'projects') => {
    if (id === 'github' || id === 'linkedin') {
      if (profile[id]) window.open(profile[id], '_blank', 'noopener,noreferrer');
      else
        notify(
          'Not connected yet',
          `The ${id === 'github' ? 'GitHub' : 'LinkedIn'} profile hasn't been added.`,
        );
    } else if (id === 'projects') open('explorer', 'projects');
    else open(id);
    setPanel(null);
    setContext(null);
  };
  const toggle = (next: Panel) => {
    setPanel((p) => (p === next ? null : next));
    setContext(null);
    setQuery('');
  };
  const clickDesktop = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('button,input,.app-window,.os-panel')) {
      setSelected(null);
      setPanel(null);
      setContext(null);
    }
  };
  const appResults = (Object.keys(appNames) as AppId[]).filter((id) =>
    appNames[id].toLowerCase().includes(query.toLowerCase()),
  );
  const noteFiles = documents((s) => s.files);
  const noteResults =
    wide && query
      ? noteFiles.filter((f) => !f.deleted && f.name.toLowerCase().includes(query.toLowerCase()))
      : [];
  const folderResults = folders.filter((f) =>
    (f.name + ' ' + f.description).toLowerCase().includes(query.toLowerCase()),
  );
  const projectResults = query.trim() ? searchProjects(query) : [];
  const webResults = shortcuts.filter(
    (s) =>
      (s.id === 'github' || s.id === 'linkedin') &&
      profile[s.id] &&
      (s.name + ' ' + profile[s.id]).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const taskbarApps = [...pinned, ...windows.map((w) => w.id).filter((id) => !pinned.includes(id))];
  return (
    <MenuContext.Provider value={wide ? menus.show : null}>
      <main
        ref={host}
        className="desktop"
        style={wide ? ({ '--dim': (100 - brightness) / 100 } as React.CSSProperties) : undefined}
        onClickCapture={wide ? rememberLaunch : undefined}
        onClick={clickDesktop}
        onKeyDown={(e) => {
          if (!wide || !e.key.startsWith('Arrow') || !(e.target as Element).closest('.taskbar')) return;
          e.preventDefault();
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>('.taskbar button:not(:disabled)'),
          );
          const i = items.indexOf(e.target as HTMLButtonElement);
          items[
            (i + (['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1) + items.length) % items.length
          ]?.focus({ preventScroll: true });
        }}
        onPointerDownCapture={(e) => {
          if (wide && (e.target as Element).closest('.app-window,.icon-field')) setPanel(null);
        }}
        onContextMenu={(e) => {
          if (wide) {
            const target = e.target as Element;
            const button = target.closest<HTMLButtonElement>(
              '.pinned-grid button,.recommended-folders button,.search-results button,.explorer-sidebar button,.breadcrumbs button,.browser-favorites button',
            );
            if (button) {
              const name = button.querySelector('strong')?.textContent || button.textContent || 'Item';
              menus.show(e, {
                name,
                location: panel ? 'Start' : 'Desktop',
                kind: 'Shortcut',
                open: () => button.click(),
              });
              return;
            }
            if (
              target.closest('.app-window,.os-panel') &&
              !target.closest('input,textarea,select,a,[contenteditable]')
            ) {
              e.preventDefault();
              return;
            }
            if (!(e.target as Element).closest('.app-window,.os-panel,input,textarea')) {
              setPanel(null);
              menus.show(e);
            }
            return;
          }
          if (!(e.target as HTMLElement).closest('.app-window,input,textarea')) {
            e.preventDefault();
            const bounds = e.currentTarget.getBoundingClientRect();
            const scale = bounds.width / e.currentTarget.offsetWidth;
            setContext({
              x: Math.min((e.clientX - bounds.left) / scale, e.currentTarget.offsetWidth - 230),
              y: Math.min((e.clientY - bounds.top) / scale, e.currentTarget.offsetHeight - 220),
            });
            setPanel(null);
          }
        }}
      >
        <Wallpaper variant={wallpaper} desktop={wide} />
        <div className="mobile-clock">
          <span>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
          <p>{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        {wide ? (
          <DesktopIcons action={action} size={size} items={shortcuts} launch={launch} />
        ) : (
          <div className="desktop-shortcuts" aria-label="Desktop shortcuts">
            {shortcuts.map((s) => (
              <button
                key={s.id}
                className={`desktop-shortcut ${selected === s.id ? 'selected' : ''}`}
                onClick={() => {
                  setSelected(s.id);
                  launch(s.id);
                }}
                title={`Open ${s.name}`}
              >
                <Icon name={s.id} size={43} />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        )}
        {windows.map((win) => (
          <AppWindow key={win.id} win={win}>
            <AppContent win={win} onLock={onLock} onShutdown={onShutdown} />
          </AppWindow>
        ))}
        {wide && menus.menu && (
          <DesktopMenu
            menu={menus.menu}
            close={menus.close}
            arrange={(type) => arrange({ type })}
            size={size}
            resize={resize}
            lock={onLock}
          />
        )}
        {context && (
          <div className="desktop-context os-panel" style={{ left: context.x, top: context.y }}>
            <span>YOUR DESKTOP</span>
            <button
              onClick={() => {
                open('explorer', 'home');
                setContext(null);
              }}
            >
              <Icon name="explorer" size={18} />
              Open portfolio
              <ChevronRight size={14} />
            </button>
            <button
              onClick={() => {
                open('settings');
                setContext(null);
              }}
            >
              <Settings size={17} />
              Personalize
            </button>
            <div className="context-divider" />
            <button
              onClick={() => {
                setContext(null);
                onLock();
              }}
            >
              <LockKeyhole size={16} />
              Lock screen
            </button>
          </div>
        )}
        {(panel === 'start' || panel === 'search') && (
          <section
            onKeyDown={wide ? startKeys : undefined}
            className={`launcher-panel os-panel ${panel === 'search' ? 'search-panel' : ''}`}
            aria-label={panel === 'start' ? 'Start menu' : 'Search portfolio'}
          >
            <label className="launcher-search">
              <Search size={17} />
              <input
                ref={searchField}
                placeholder="Search apps and files"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search apps and folders"
                autoFocus={panel === 'search'}
              />
              <kbd>Ctrl Space</kbd>
            </label>
            {query ? (
              <div className="search-results">
                <div className="section-label">
                  Apps <span>{appResults.length}</span>
                </div>
                {appResults.map((id) => (
                  <button key={id} onClick={() => launch(id)}>
                    <Icon name={id} size={25} />
                    <span>{appNames[id]}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
                <div className="section-label">
                  Folders <span>{folderResults.length}</span>
                </div>
                {folderResults.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      open('explorer', f.id);
                      setPanel(null);
                    }}
                  >
                    <Icon name={f.icon} size={25} folder />
                    <span>{f.name}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
                {webResults.map((s) => (
                  <button key={s.id} onClick={() => launch(s.id)}>
                    <Icon name={s.id} size={25} />
                    <span>{s.name}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
                {projectResults.length > 0 && (
                  <div className="section-label">
                    Projects <span>{projectResults.length}</span>
                  </div>
                )}
                {projectResults.map((p) => (
                  <button
                    key={p.repo}
                    onClick={() => {
                      open('explorer', projectPath(p));
                      setPanel(null);
                    }}
                  >
                    <Icon name="code" size={25} folder />
                    <span>{p.name}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
                {noteResults.length > 0 && <div className="section-label">Documents</div>}
                {noteResults.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => {
                      openNote(file.id);
                      setPanel(null);
                    }}
                  >
                    <Icon name="file" size={25} />
                    {file.name}
                  </button>
                ))}
                {!webResults.length &&
                  !projectResults.length &&
                  !noteResults.length &&
                  !appResults.length &&
                  !folderResults.length && (
                    <p className="no-results">No matches. Try “projects” or “terminal”.</p>
                  )}
              </div>
            ) : (
              <>
                <div className="launcher-label">
                  <span>Pinned</span>
                  <small></small>
                </div>
                <div className="pinned-grid">
                  {(
                    ['explorer', 'browser', 'terminal', 'notes', 'calculator', 'settings'] as AppId[]
                  ).map((id) => (
                    <button onClick={() => launch(id)} key={id}>
                      <Icon name={id} size={33} />
                      <span>{appNames[id]}</span>
                    </button>
                  ))}
                </div>
                <div className="launcher-label">
                  <span>Recommended</span>
                </div>
                <div className="recommended-folders">
                  {folders
                    .filter((f) => ['about', 'projects'].includes(f.id))
                    .map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          open('explorer', f.id);
                          setPanel(null);
                        }}
                      >
                        <Icon name={f.icon} size={34} folder />
                        <span>
                          <strong>{f.name}</strong>
                          <small>{f.description}</small>
                        </span>
                        <ArrowRight size={15} />
                      </button>
                    ))}
                </div>
              </>
            )}
            <footer className="launcher-footer">
              <div className="session-user">
                <span>
                  <OSMark size={17} />
                </span>
                <div>
                  {profile.name}
                  <small>Local account</small>
                </div>
              </div>
              <button
                onClick={() => {
                  setPanel(null);
                  onLock();
                }}
                aria-label="Lock desktop"
                title="Lock desktop"
              >
                <LockKeyhole size={17} />
              </button>
              <button
                onClick={() => {
                  setPanel(null);
                  onShutdown();
                }}
                aria-label="Shut down"
                title="Shut down"
              >
                <Power size={18} />
              </button>
            </footer>
          </section>
        )}
        {panel === 'system' && (
          <SystemPanel
            openSettings={() => {
              open('settings');
              setPanel(null);
            }}
            onLock={onLock}
          />
        )}
        {panel === 'calendar' && <CalendarPanel now={now} />}
        {wide && panel === 'notices' && <NotificationCentre />}
        {toast && (
          <aside className="notification os-panel" role="status">
            <div>
              <span className="notification-icon">
                <Bell size={18} />
              </span>
              <strong>{toast.title}</strong>
              <button aria-label="Dismiss notification" onClick={() => useOS.setState({ toast: null })}>
                <X size={15} />
              </button>
            </div>
            <p>{toast.message}</p>
            <small>PORTFOLIO OS · JUST NOW</small>
          </aside>
        )}
        {tasks.content(showAll)}
        <footer
          className="taskbar"
          onContextMenu={(e) => {
            if (!wide) return;
            e.preventDefault();
            e.stopPropagation();
            setPanel(null);
            if ((e.target as Element).closest('.taskbar-start')) {
              e.stopPropagation();
              menus.show(e, {
                name: 'Start',
                kind: 'System',
                location: 'Desktop',
                label: 'File Explorer',
                open: () => open('explorer'),
                hideProperties: true,
                actions: {
                  Projects: () => launch('projects'),
                  GitHub: () => launch('github'),
                  Terminal: () => open('terminal'),
                  Settings: () => open('settings'),
                  'Lock screen': onLock,
                  'Shut down': onShutdown,
                },
              });
              return;
            }
            tasks.show(e.currentTarget, 'desktop', true, e.clientX);
          }}
        >
          <button
            className={`taskbar-start ${panel === 'start' ? 'selected' : ''}`}
            onClick={() => toggle('start')}
            aria-label="Open Start menu"
            aria-expanded={panel === 'start'}
          >
            <OSMark size={25} />
          </button>
          <button
            className={`taskbar-search ${panel === 'search' ? 'selected' : ''}`}
            onClick={() => toggle('search')}
            aria-label="Search portfolio"
            aria-expanded={panel === 'search'}
          >
            <Search size={18} />
            <span>Search</span>
          </button>
          <div className="taskbar-divider" />
          <div ref={taskbarStrip} className="taskbar-apps">
            {taskbarApps.map((id) => {
              const w = windows.find((w) => w.id === id);
              return (
                <button
                  data-task={id}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'touch' && wide && w && !panel)
                      tasks.show(e.currentTarget, id, false);
                  }}
                  onPointerLeave={wide ? tasks.leave : undefined}
                  onContextMenu={(e) => {
                    if (wide) {
                      e.preventDefault();
                      e.stopPropagation();
                      setPanel(null);
                      tasks.show(e.currentTarget, id, true);
                    }
                  }}
                  className={`taskbar-app ${w ? 'running' : ''} ${active === id && !w?.minimized ? 'active' : ''}`}
                  key={id}
                  aria-label={`Open ${appNames[id]}`}
                  title={wide && w ? undefined : appNames[id]}
                  onClick={() => {
                    setPanel(null);
                    if (w && active === id && !w.minimized) useOS.getState().minimize(id);
                    else open(id);
                  }}
                >
                  <Icon name={id} size={28} />
                  <i />
                </button>
              );
            })}
          </div>
          <div className="taskbar-divider system-divider" />
          <button
            className={`system-tray ${panel === 'system' ? 'selected' : ''}`}
            onClick={() => toggle('system')}
            aria-label="Quick settings"
            aria-expanded={panel === 'system'}
          >
            <Wifi size={16} />
            {useOS((s) => s.sound) ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <BatteryFull size={19} />
          </button>
          <button
            className="taskbar-clock"
            onClick={() => toggle('calendar')}
            aria-label="Open calendar"
            aria-expanded={panel === 'calendar'}
          >
            <span>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
            <small>
              {now.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' })}
            </small>
          </button>
          {wide && (
            <button
              className="notification-button"
              aria-label="Notification centre"
              aria-expanded={panel === 'notices'}
              onClick={() => {
                useOS.setState({ unread: 0, toast: null });
                toggle('notices');
              }}
            >
              <Bell size={17} />
              {unread > 0 && <b>{unread}</b>}
            </button>
          )}
          <button
            className="show-desktop"
            aria-label="Show desktop"
            title="Show desktop"
            onClick={showAll}
          />
        </footer>
      </main>
    </MenuContext.Provider>
  );
}
function SystemPanel({ openSettings, onLock }: { openSettings: () => void; onLock: () => void }) {
  const wide = useWide();
  const sound = useOS((s) => s.sound),
    motion = useOS((s) => s.reducedMotion);
  return (
    <section className="system-panel os-panel" aria-label="Quick settings">
      <div className="quick-settings">
        <button className={sound ? 'on' : ''} onClick={() => useOS.getState().setSound(!sound)}>
          {sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
          <span>{wide ? 'System sounds' : 'Startup sound'}</span>
        </button>
        <button className={motion ? 'on' : ''} onClick={() => useOS.getState().setMotion(!motion)}>
          <Moon size={21} />
          <span>Reduce motion</span>
        </button>
        <button onClick={onLock}>
          <LockKeyhole size={21} />
          <span>Lock</span>
        </button>
      </div>
      {wide && <Levels />}
      <div className="system-session">
        <span className="status-dot" />
        <div>
          <strong>Guest session</strong>
          <small>Your personal space, in the browser.</small>
        </div>
        <Check size={16} />
      </div>
      <footer>
        <span>
          <BatteryFull size={19} /> {wide ? 'Portfolio OS' : 'Browser-powered'}
        </span>
        <button aria-label="Open Settings" onClick={openSettings}>
          <Settings size={18} />
        </button>
      </footer>
    </section>
  );
}
function CalendarPanel({ now }: { now: Date }) {
  const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return (
    <section className="calendar-panel os-panel" aria-label="Calendar">
      <span className="eyebrow">A MOMENT IN TIME</span>
      <h2>{now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
      <div className="calendar-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <small key={`day-${i}`}>{d}</small>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => (
          <span className={i + 1 === now.getDate() ? 'today' : ''} key={i}>
            {i + 1}
          </span>
        ))}
      </div>
      <p>{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    </section>
  );
}
