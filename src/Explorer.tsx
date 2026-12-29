import { createPortal } from 'react-dom';
import { Projects, ProjectDetail } from './Projects';
import { Documents, openNote, documents } from './Documents';
import { useLayoutEffect, useEffect, useState, useRef } from 'react';
import {
  Copy,
  Columns3,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  ChevronDown,
  Plus,
  ArrowDownAZ,
  Download,
  ExternalLink,
  Grid2X2,
  HardDrive,
  Home,
  List,
  Search,
  X,
} from 'lucide-react';
import {
  matchesFolder,
  folders,
  folderName,
  profile,
  projectAt,
  projectPath,
  searchProjects,
  type FolderId,
} from './content';
import { useOS, type WindowState } from './store';
import { useItemMenu } from './DesktopMenu';
import { useWide } from './DesktopIcons';
import { nextItem, range } from './navigation';
import Icon from './Icon';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
const usePins = create<{ ids: FolderId[]; toggle: (id: FolderId) => void }>()(
  persist(
    (set) => ({
      ids: ['about', 'projects', 'experience', 'resume', 'contact'],
      toggle: (id) =>
        set(({ ids }) => ({ ids: ids.includes(id) ? ids.filter((k) => k !== id) : [...ids, id] })),
    }),
    { name: 'portfolio-explorer-pins' },
  ),
);
export default function Explorer({ win }: { win: WindowState }) {
  const menu = useItemMenu();
  const wide = useWide();
  const pins = usePins();
  function folderActions(id: FolderId) {
    return {
      'Open in new tab': () => addTab(id),
      [pins.ids.includes(id) ? 'Unpin from Quick access' : 'Pin to Quick access']: () => pins.toggle(id),
    };
  }
  const [host, setHost] = useState<Element | null>(null);
  const [editing, setEditing] = useState(false);
  const [drives, setDrives] = useState(true);
  const [expanded, setExpanded] = useState(true);
  const search = useRef<HTMLInputElement>(null);
  const nextKey = useRef(1);
  function makeTab(key: number, folder: FolderId = 'home') {
    const history: FolderId[] = projectAt(folder) ? ['projects', folder] : [folder];
    return {
      key,
      history,
      index: history.length - 1,
      query: '',
      list: false,
      details: false,
      sorted: false,
    };
  }
  const [tabs, setTabs] = useState(() => [makeTab(0, win.folder ?? 'pc')]);
  const [active, setActive] = useState(0);
  const tab = tabs[active];
  const { history, index, query, list, details, sorted } = tab;
  const path = history[index];
  function update(change: Partial<typeof tab>) {
    setTabs((all) => all.map((t) => (t.key === tab.key ? { ...t, ...change } : t)));
  }
  const setQuery = (query: string) => update({ query });
  const setList = (list: boolean) => update({ list });
  const setDetails = (details: boolean) => update({ details });
  const setSorted = (sorted: boolean) => update({ sorted });
  function addTab(folder: FolderId = 'home') {
    setTabs([...tabs, makeTab(nextKey.current++, folder)]);
    setActive(tabs.length);
  }
  function closeTab(i: number) {
    if (tabs.length === 1) return useOS.getState().close(win.id);
    setTabs(tabs.filter((_, n) => n !== i));
    setActive(Math.min(active - Number(i < active), tabs.length - 2));
  }
  function travel(index: number) {
    update({ index, query: '' });
  }
  function navigate(id: FolderId) {
    if (path === id) return setQuery('');
    update({ history: [...history.slice(0, index + 1), id], index: index + 1, query: '' });
  }
  const previousNavigation = useRef(win.navigation);
  useEffect(() => {
    if (previousNavigation.current !== win.navigation && win.folder)
      update(makeTab(tab.key, win.folder));
    previousNavigation.current = win.navigation;
  }, [win.navigation, win.folder]);
  const trail: FolderId[] =
    path === 'home' || path === 'pc'
      ? [path]
      : path === 'documents' || path === 'portfolio'
        ? ['pc', path]
        : projectAt(path)
          ? ['pc', 'portfolio', 'projects', path]
          : ['pc', 'portfolio', path];
  const address = trail.includes('portfolio')
    ? 'D:\\' + trail.slice(2).map(folderName).join('\\')
    : folderName(path);
  function goAddress(value: string) {
    const clean = (s: string) => s.trim().replaceAll('/', '\\').replace(/\\+$/, '').toLowerCase();
    const input = clean(value);
    const locations: FolderId[] = [
      'home',
      'pc',
      'documents',
      'portfolio',
      ...folders.map((f) => f.id),
      ...profile.projects.map(projectPath),
    ];
    const target = locations.find((id) => {
      const name = folderName(id);
      const full =
        id === 'portfolio'
          ? 'D:'
          : id === 'documents'
            ? 'This PC\\Documents'
            : 'D:\\' + (projectAt(id) ? 'Projects\\' : '') + name;
      return [name, id, full, full.replace('D:', 'This PC\\Portfolio (D:)')].some(
        (v) => clean(v) === input,
      );
    });
    if (target) {
      navigate(target);
      setEditing(false);
    } else useOS.getState().notify('Location unavailable', 'Enter a portfolio folder or project name.');
  }
  const showDetails = wide && details;
  const [selected, select] = useState<string[]>([]);
  const anchor = useRef('');
  const grid = useRef<HTMLDivElement>(null);
  const project = projectAt(path);
  const projectCount = query.trim() ? searchProjects(query).length : 0;
  const parent = project
    ? 'projects'
    : path === 'pc' || path === 'home'
      ? 'home'
      : path === 'portfolio' || path === 'documents'
        ? 'pc'
        : 'portfolio';
  const matchingNotes = documents(
    (s) => wide && s.files.some((f) => !f.deleted && f.name.toLowerCase().includes(query.toLowerCase())),
  );
  const folderItems = folders.filter(
    (f) => (path !== 'home' || query || pins.ids.includes(f.id)) && matchesFolder(f, query),
  );
  if (sorted) folderItems.sort((a, b) => a.name.localeCompare(b.name));
  const ids = folderItems.map((f) => f.id);
  useEffect(() => {
    select([]);
    anchor.current = '';
  }, [tab.key, path, query, win.navigation, expanded]);
  function choose(id: string, extend: boolean, toggle = false) {
    if (extend && anchor.current) {
      select(range(ids, anchor.current, id));
      return;
    }
    anchor.current = id;
    select(
      toggle ? (selected.includes(id) ? selected.filter((k) => k !== id) : [...selected, id]) : [id],
    );
  }
  function keys(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.defaultPrevented) return;
    if (
      !wide ||
      (e.target as Element).closest('.explorer-tabs-host') ||
      (e.target as Element).closest('input,textarea,.doc-list')
    )
      return;
    const row = (e.target as Element).closest('.work-row');
    if ((row || !grid.current) && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
      const rows = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.work-row'));
      if (rows.length) {
        e.preventDefault();
        const current = rows.indexOf(row as HTMLButtonElement);
        const index = Math.max(0, Math.min(rows.length - 1, current + (e.key === 'ArrowDown' ? 1 : -1)));
        const button = rows[index];
        button.focus({ preventScroll: true });
        const pane = button.closest<HTMLElement>('.explorer-content')!;
        const visible = pane.getBoundingClientRect(),
          item = button.getBoundingClientRect();
        pane.scrollTop +=
          ((Math.max(0, item.bottom - visible.bottom) + Math.min(0, item.top - visible.top)) *
            pane.offsetHeight) /
          visible.height;
        return;
      }
    }
    if (!grid.current) {
      if (path === 'documents' && e.key.startsWith('Arrow')) {
        e.preventDefault();
        e.currentTarget.querySelector<HTMLButtonElement>('.doc-file')?.focus({ preventScroll: true });
      }
      return;
    }
    const buttons = Array.from(grid.current.querySelectorAll<HTMLButtonElement>('.folder-item'));
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      select(ids);
      anchor.current = ids[0] ?? '';
      return;
    }
    if (e.key === 'Escape') {
      select([]);
      return;
    }
    const columns =
      list || showDetails ? 1 : getComputedStyle(grid.current).gridTemplateColumns.split(' ').length;
    const index = nextItem(
      e.key,
      buttons.indexOf(e.target as HTMLButtonElement),
      buttons.length,
      columns,
    );
    if (index < 0) return;
    e.preventDefault();
    choose(ids[index], e.shiftKey);
    const button = buttons[index];
    button.focus({ preventScroll: true });
    const content = button.closest<HTMLElement>('.explorer-content')!;
    const bounds = content.getBoundingClientRect(),
      rect = button.getBoundingClientRect();
    const scale = bounds.height / content.offsetHeight;
    content.scrollTop +=
      (Math.max(0, rect.bottom - bounds.bottom) + Math.min(0, rect.top - bounds.top)) / scale;
  }
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    setHost(root.current?.closest('.app-window')?.querySelector('.explorer-tabs-host') ?? null);
  }, []);
  useLayoutEffect(() => {
    const row = host?.querySelector('.file-tabs');
    const current = row?.children[active] as HTMLElement | undefined;
    if (row && current)
      row.scrollLeft = Math.max(
        current.offsetLeft + current.offsetWidth - row.clientWidth,
        Math.min(row.scrollLeft, current.offsetLeft),
      );
  }, [active, host, tabs.length]);
  useEffect(() => {
    setEditing(false);
    setExpanded(true);
  }, [tab.key, path, query]);
  useEffect(() => {
    const el = root.current?.closest<HTMLElement>('.app-window');
    el?.addEventListener('keydown', shortcut);
    return () => el?.removeEventListener('keydown', shortcut);
  });
  function shortcut(e: KeyboardEvent) {
    if (e.altKey && e.key === 'ArrowLeft' && index > 0) travel(index - 1);
    else if (e.altKey && e.key === 'ArrowRight' && index < history.length - 1) travel(index + 1);
    else if (e.altKey && e.key === 'ArrowUp') navigate(parent);
    else if ((e.ctrlKey && e.key === 'l') || (e.altKey && e.key === 'd')) setEditing(true);
    else if (e.ctrlKey && e.key === 'f') search.current?.select();
    else if (e.ctrlKey && e.key === 't') addTab();
    else if (e.ctrlKey && e.key === 'w') closeTab(active);
    else return false;
    e.preventDefault();
    return true;
  }
  const sortable =
    ['pc', 'portfolio', 'home', 'projects', 'documents'].includes(path) || Boolean(project && query);
  const isRoot = ['pc', 'home', 'portfolio'].includes(path);
  const notify = useOS((s) => s.notify);
  return (
    <div className="explorer" ref={root} onKeyDown={keys}>
      {host &&
        createPortal(
          <>
            <div className="file-tabs">
              {tabs.map((t, i) => {
                const id = t.history[t.index],
                  label = folderName(id);
                return (
                  <div
                    className="file-tab"
                    key={t.key}
                    data-current={i === active}
                    onAuxClick={(e) => {
                      if (e.button === 1) closeTab(i);
                    }}
                  >
                    <button
                      title={label}
                      aria-current={i === active ? 'page' : undefined}
                      onClick={() => setActive(i)}
                    >
                      {id === 'home' ? (
                        <Home size={16} />
                      ) : (
                        <Icon name={id === 'pc' ? 'pc' : 'explorer'} size={18} />
                      )}
                      <span>{label}</span>
                    </button>
                    <button
                      title={'Close ' + label + ' tab'}
                      aria-label={'Close ' + label + ' tab'}
                      onClick={() => closeTab(i)}
                    >
                      <X size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              className="new-file-tab"
              aria-label="New tab"
              title="New tab"
              onClick={() => addTab()}
            >
              <Plus size={16} />
            </button>
          </>,
          host,
        )}

      <div className="explorer-address">
        <div className="navigation-buttons">
          <button
            aria-label="Go back"
            disabled={index === 0}
            onClick={() => {
              travel(index - 1);
              setQuery('');
            }}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            aria-label="Go forward"
            disabled={index === history.length - 1}
            onClick={() => {
              travel(index + 1);
              setQuery('');
            }}
          >
            <ArrowRight size={17} />
          </button>
          <button
            aria-label="Go to parent folder"
            disabled={path === 'home'}
            onClick={() => navigate(parent)}
          >
            <ArrowUp size={17} />
          </button>
        </div>
        {editing ? (
          <input
            className="breadcrumbs path-input"
            aria-label="Address"
            autoFocus
            defaultValue={address}
            onFocus={(e) => e.target.select()}
            onBlur={() => setEditing(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setEditing(false);
              if (e.key === 'Enter') goAddress(e.currentTarget.value);
            }}
          />
        ) : (
          <nav className="breadcrumbs" aria-label="Folder path" onClick={() => setEditing(true)}>
            {trail.map((id, i) => (
              <button
                className="path-part"
                key={id}
                title={folderName(id)}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(id);
                }}
              >
                {i === 0 ? (
                  id === 'home' ? (
                    <Home size={16} />
                  ) : (
                    <Icon name="pc" size={17} />
                  )
                ) : (
                  <ChevronRight size={13} />
                )}
                <span>{folderName(id)}</span>
              </button>
            ))}
            <button aria-label="Edit address" className="edit-path" title="Edit address (Alt+D)">
              <ChevronDown size={14} />
            </button>
          </nav>
        )}

        <label className="explorer-search">
          <Search size={15} />
          <input
            ref={search}
            value={query}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
            }}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${folderName(path)}`}
            aria-label={`Search ${folderName(path)}`}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={12} />
            </button>
          )}
        </label>
      </div>
      <div className="explorer-toolbar">
        <div className="explorer-commands">
          <button
            onClick={() => (wide ? openNote() : useOS.getState().open('notes'))}
            title="Create a note"
          >
            <Plus size={17} />
            <span>New note</span>
          </button>
          <span className="command-divider" />
          <button
            title="Copy as path"
            aria-label="Copy as path"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(address);
                notify('Path copied', address);
              } catch {
                setEditing(true);
              }
            }}
          >
            <Copy size={16} />
          </button>
          {sortable && (
            <button
              title={sorted ? 'Restore original order' : 'Sort by name'}
              onClick={() => setSorted(!sorted)}
              aria-pressed={sorted}
            >
              <ArrowDownAZ size={17} />
              <span>{sorted ? 'Name' : 'Sort'}</span>
            </button>
          )}
        </div>
        {isRoot && (
          <div className="view-controls">
            <button
              className={!showDetails && !list ? 'selected' : ''}
              onClick={() => {
                setDetails(false);
                setList(false);
              }}
              aria-label="Grid view"
            >
              <Grid2X2 size={16} />
            </button>
            <button
              className={!showDetails && list ? 'selected' : ''}
              onClick={() => {
                setDetails(false);
                setList(true);
              }}
              aria-label="List view"
            >
              <List size={18} />
            </button>
            {wide && (
              <button
                className={showDetails ? 'selected' : ''}
                onClick={() => setDetails(true)}
                aria-label="Details view"
              >
                <Columns3 size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="explorer-layout">
        <aside className="explorer-sidebar">
          <button
            title="Home"
            className={path === 'home' ? 'selected' : ''}
            onClick={() => navigate('home')}
          >
            <Home size={16} />
            Home
          </button>
          <button
            title="This PC"
            className={path === 'pc' ? 'selected' : ''}
            onClick={() => navigate('pc')}
          >
            <Icon name="pc" size={17} />
            This PC
          </button>
          {wide && (
            <button
              onContextMenu={(e) =>
                menu?.(e, {
                  name: 'Documents',
                  kind: 'Folder',
                  location: 'This PC',
                  open: () => navigate('documents'),
                  actions: { 'New text document': () => openNote() },
                })
              }
              title="Documents"
              className={path === 'documents' ? 'selected' : ''}
              onClick={() => navigate('documents')}
            >
              <Icon name="file" size={17} />
              Documents
            </button>
          )}
          <div className="sidebar-divider" />
          <span className="sidebar-label">Quick access</span>
          {folders
            .filter((f) => pins.ids.includes(f.id))
            .map((f) => (
              <button
                title={f.name}
                className={path === f.id || (project && f.id === 'projects') ? 'selected' : ''}
                key={f.id}
                onContextMenu={(e) =>
                  menu?.(e, {
                    name: f.name,
                    kind: 'Folder',
                    location: 'Portfolio (D:)',
                    description: f.description,
                    open: () => navigate(f.id),
                    actions: folderActions(f.id),
                  })
                }
                onClick={() => navigate(f.id)}
              >
                <Icon name={f.icon} size={17} folder />
                {f.name}
              </button>
            ))}
          <div className="sidebar-divider" />
          <button
            title="Portfolio (D:)"
            className={path === 'portfolio' ? 'selected' : ''}
            onClick={() => navigate('portfolio')}
          >
            <HardDrive size={17} />
            Portfolio (D:)
          </button>
        </aside>
        <div
          className="explorer-content"
          key={tab.key + path}
          onClick={(e) => {
            if (!(e.target as Element).closest('button')) select([]);
          }}
          onContextMenu={(e) => {
            const a = (e.target as Element).closest('a');
            if (!a && !(e.target as Element).closest('input,button,textarea,.edit-name'))
              menu?.(e, {
                name: folderName(path),
                kind: 'Folder',
                location: 'This PC',
                label: 'New text document',
                open: () => openNote(),
                actions: {
                  ...(sortable
                    ? { [sorted ? 'Default order' : 'Sort by name']: () => setSorted(!sorted) }
                    : {}),
                  ...(isRoot
                    ? {
                        Details: () => setDetails(true),
                        Grid: () => {
                          setList(false);
                          setDetails(false);
                        },
                      }
                    : {}),
                },
                hideProperties: true,
              });
            if (a)
              menu?.(e, {
                name: a.textContent || 'Link',
                kind: 'Link',
                location: folderName(path),
                description: a.href,
                open: () => a.click(),
              });
          }}
        >
          {path === 'documents' ? (
            <Documents query={query} sorted={sorted} />
          ) : isRoot ? (
            <>
              {path === 'pc' && !query && (
                <>
                  <button
                    className="section-label"
                    aria-expanded={drives}
                    onClick={() => setDrives(!drives)}
                  >
                    <ChevronDown size={15} />
                    Devices and drives <span>(2)</span>
                  </button>
                  {drives && (
                    <div className="drive-grid">
                      <button
                        className="drive-card"
                        onContextMenu={(e) =>
                          menu?.(e, {
                            name: 'System (C:)',
                            kind: 'Virtual drive',
                            location: 'This PC',
                            open: () => useOS.getState().open('settings'),
                          })
                        }
                        onClick={() => useOS.getState().open('settings')}
                      >
                        <HardDrive size={42} />
                        <div>
                          <strong>System (C:)</strong>
                          <div className="drive-meter">
                            <i style={{ width: '32%' }} />
                          </div>
                          <small>Applications and preferences</small>
                        </div>
                      </button>
                      <button
                        className="drive-card portfolio-drive"
                        onContextMenu={(e) =>
                          menu?.(e, {
                            name: 'Portfolio (D:)',
                            kind: 'Virtual drive',
                            location: 'This PC',
                            open: () => navigate('portfolio'),
                          })
                        }
                        onClick={() => navigate('portfolio')}
                      >
                        <HardDrive size={42} />
                        <div>
                          <strong>Portfolio (D:)</strong>
                          <div className="drive-meter">
                            <i style={{ width: '68%' }} />
                          </div>
                          <small>Projects, files and documents</small>
                        </div>
                      </button>
                    </div>
                  )}
                </>
              )}
              <button
                className="section-label"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                <ChevronDown size={15} />
                {query ? 'Matching folders' : path === 'home' ? 'Quick access' : 'Folders'}{' '}
                <span>({folderItems.length})</span>
              </button>
              {!expanded ? null : folderItems.length ? (
                <div
                  ref={grid}
                  className={`folder-grid ${showDetails ? 'details-view' : list ? 'list-view' : ''}`}
                >
                  {showDetails && (
                    <div className="details-heading">
                      <span>Name</span>
                      <span>Type</span>
                      <span>Description</span>
                    </div>
                  )}
                  {folderItems.map((f) => (
                    <button
                      key={f.id}
                      className="folder-item"
                      onFocus={(e) => {
                        if (wide && e.relatedTarget === e.currentTarget.closest('.app-window'))
                          choose(f.id, false);
                      }}
                      aria-pressed={wide ? selected.includes(f.id) : undefined}
                      onContextMenu={(e) => {
                        if (wide) choose(f.id, false);
                        menu?.(e, {
                          name: f.name,
                          kind: 'Folder',
                          location: folderName(path),
                          description: f.description,
                          open: () => navigate(f.id),
                          actions: folderActions(f.id),
                        });
                      }}
                      onAuxClick={(e) => {
                        if (e.button === 1) addTab(f.id);
                      }}
                      onClick={(e) => {
                        if (wide && (e.ctrlKey || e.metaKey || e.shiftKey))
                          choose(f.id, e.shiftKey, true);
                        else navigate(f.id);
                      }}
                    >
                      <Icon name={f.icon} size={48} folder />
                      <strong>{f.name}</strong>
                      {showDetails && <span>File folder</span>}
                      <small>{f.description}</small>
                      <ChevronRight className="folder-chevron" size={15} />
                    </button>
                  ))}
                </div>
              ) : query && (matchingNotes || projectCount > 0) ? null : (
                <Empty
                  title={query ? 'Nothing matches that search.' : 'No pinned folders'}
                  text={
                    query
                      ? 'Try another folder name.'
                      : 'Right-click a folder in This PC to pin it here.'
                  }
                  icon="folder"
                />
              )}
              {projectCount > 0 && <Projects query={query} navigate={navigate} sorted={sorted} />}
              {wide && (query ? matchingNotes : path === 'home') && (
                <Documents query={query} sorted={sorted} />
              )}
            </>
          ) : (
            <FolderContent
              path={path}
              query={query}
              notify={notify}
              navigate={navigate}
              sorted={sorted}
            />
          )}
        </div>
      </div>
      <footer className="explorer-status">
        <span>
          {isRoot
            ? `${folderItems.length} folders${projectCount ? ` · ${projectCount} projects` : ''}`
            : `${folderName(path)}`}
          {wide && isRoot && <span aria-live="polite">　·　{selected.length} selected</span>}
        </span>
        <span>{address}</span>
      </footer>
    </div>
  );
}

export function FolderContent({
  path,
  query,
  notify,
  navigate,
  sorted,
}: {
  navigate: (id: FolderId) => void;
  sorted?: boolean;
  path: FolderId;
  query: string;
  notify: (title: string, message: string) => void;
}) {
  const menu = useItemMenu();
  const project = projectAt(path);
  if (project)
    return query ? (
      <Projects query={query} navigate={navigate} sorted={sorted} />
    ) : (
      <ProjectDetail project={project} navigate={navigate} />
    );
  const f = folders.find((f) => f.id === path)!;
  const matches = (v: string) => v.toLowerCase().includes(query.toLowerCase());
  return (
    <div className="folder-detail">
      <div className="detail-heading">
        <Icon name={f.icon} size={42} folder />
        <div>
          <span className="eyebrow">PORTFOLIO / {f.name.toUpperCase()}</span>
          <h2>{f.name}</h2>
          <p>{f.description}</p>
        </div>
      </div>
      {path === 'about' && (
        <>
          <div
            className="about-letter"
            onContextMenu={(e) =>
              menu?.(e, {
                name: 'Introduction',
                kind: 'Text',
                location: f.name,
                open: () => notify(profile.greeting, profile.bio || profile.introduction),
              })
            }
          >
            <span className="letter-label">{profile.title}</span>
            <h3>{profile.greeting}</h3>
            <p>{profile.introduction}</p>
            {profile.bio ? (
              <p>{profile.bio}</p>
            ) : (
              <p className="muted">
                A personal introduction is on its way. In the meantime, make yourself at home.
              </p>
            )}
            <div className="letter-signature">
              <span>I’m looking for a software development or full-stack internship.</span>
              <Icon name="sparkles" size={23} />
            </div>
          </div>
          <div className="about-shortcuts">
            <button onClick={() => navigate('projects')}>
              Explore projects <ArrowRight size={15} />
            </button>
            <button onClick={() => navigate('experience')}>
              Experience <ArrowRight size={15} />
            </button>
            <button onClick={() => useOS.getState().open('terminal')}>
              Try the terminal <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
      {path === 'projects' && <Projects query={query} navigate={navigate} sorted={sorted} />}
      {path === 'experience' && (
        <div className="timeline-list">
          <p className="internship-summary">{profile.internshipSummary}</p>
          {profile.experience
            .filter((e) => matches([e.title, e.company, e.product, e.dates, e.detail].join(' ')))
            .map((e) => (
              <article key={e.company + e.title}>
                <small>{e.dates}</small>
                <h3>{e.title}</h3>
                <p>
                  <strong>{e.product}</strong>
                </p>
                <p>{e.detail}</p>
              </article>
            ))}
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn profile <ExternalLink size={15} />
          </a>
          <button className="secondary-button" onClick={() => navigate('certificates')}>
            View certificates <ArrowRight size={15} />
          </button>
        </div>
      )}
      {path === 'education' &&
        (profile.education.length ? (
          <div className="timeline-list">
            {profile.education
              .filter((e) => matches(e.title + ' ' + e.detail))
              .map((e) => (
                <article key={e.title}>
                  <small>{e.year}</small>
                  <h3>{e.title}</h3>
                  <p>{e.detail}</p>
                </article>
              ))}
          </div>
        ) : (
          <Empty
            icon="graduation"
            title="The story is still being written."
            text="Education details will appear here once added."
          />
        ))}
      {path === 'certificates' &&
        (profile.certificates.length ? (
          <div className="timeline-list">
            {profile.certificates
              .filter((e) => matches(e.title + ' ' + e.detail))
              .map((e) => (
                <article key={e.title}>
                  <small>Issued {e.issued}</small>
                  <h3>{e.title}</h3>
                  <p>{e.detail}</p>
                  <p>
                    Covers frontend development, Android testing and the SSRL website. LinkedIn may ask
                    you to sign in to view the original.
                  </p>
                  {e.url && (
                    <a href={e.url} target="_blank" rel="noreferrer">
                      View certificate on LinkedIn <ExternalLink size={14} />
                    </a>
                  )}
                </article>
              ))}
          </div>
        ) : (
          <Empty
            icon="award"
            title="Licenses and certifications"
            text="View my credentials on LinkedIn. You may need to sign in."
            actionText="View on LinkedIn"
            action={() =>
              window.open(profile.linkedin + '/details/certifications/', '_blank', 'noopener,noreferrer')
            }
          />
        ))}
      {path === 'achievements' &&
        (profile.achievements.length ? (
          <div className="timeline-list">
            {profile.achievements.filter(matches).map((e) => (
              <article key={e}>
                <h3>{e}</h3>
              </article>
            ))}
          </div>
        ) : (
          <Empty
            icon="sparkles"
            title="No achievements listed yet."
            text="You can browse my completed internship and certificate in the meantime."
            action={() => navigate('certificates')}
            actionText="View certificate"
          />
        ))}
      {path === 'resume' &&
        (profile.resume ? (
          <div
            className="resume-card"
            onContextMenu={(e) =>
              menu?.(e, {
                name: 'Resume',
                kind: 'Document',
                location: f.name,
                open: () => window.open(profile.resume, '_blank', 'noopener,noreferrer'),
              })
            }
          >
            <Icon name="file" size={64} />
            <h3>{profile.name}</h3>
            <p>{profile.title} · PDF</p>
            <a href={profile.resume} target="_blank" rel="noreferrer" className="primary-button">
              <ExternalLink size={16} /> Open resume
            </a>
            <a className="resume-download" href={profile.resume} download="Resume_Milind.pdf">
              <Download size={16} />
              Download PDF
            </a>
          </div>
        ) : (
          <Empty
            icon="file"
            title="The full picture. Coming soon."
            text="A resume hasn't been attached yet. Explore the other folders while this one gets ready."
          />
        ))}
      {path === 'contact' && (
        <>
          <div className="contact-intro">
            <h3>Let's cross paths.</h3>
            <p>
              For internship opportunities or questions about a project, email me or connect on LinkedIn.
            </p>
          </div>
          <div className="contact-options">
            {(['email', 'github', 'linkedin'] as const).map((k) => (
              <button
                key={k}
                onClick={() => {
                  const url = profile[k];
                  if (url) {
                    if (k === 'email') location.href = `mailto:${url}`;
                    else window.open(url, '_blank', 'noopener,noreferrer');
                  } else
                    notify(
                      'Not connected yet',
                      `The ${k === 'email' ? 'email address' : k === 'github' ? 'GitHub profile' : 'LinkedIn profile'} hasn't been added.`,
                    );
                }}
              >
                <Icon name={k === 'email' ? 'mail' : k} size={27} />
                <span>
                  <strong>{k === 'email' ? 'Email' : k === 'github' ? 'GitHub' : 'LinkedIn'}</strong>
                  <small>{profile[k] || 'Not connected yet'}</small>
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
export function Empty({
  icon,
  title,
  text,
  action,
  actionText,
}: {
  icon: string;
  title: string;
  text: string;
  action?: () => void;
  actionText?: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-symbol">
        <Icon name={icon} size={36} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        <button className="secondary-button" onClick={action}>
          {actionText}
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
