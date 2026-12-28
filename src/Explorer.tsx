import { Documents, openNote, documents } from './Documents';
import { useEffect, useState, useRef } from 'react';
import {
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
import { folders, folderName, profile, type FolderId } from './content';
import { useOS, type WindowState } from './store';
import { useItemMenu } from './DesktopMenu';
import { useWide } from './DesktopIcons';
import { nextItem, range } from './navigation';
import Icon from './Icon';

export default function Explorer({ win }: { win: WindowState }) {
  const menu = useItemMenu();
  const wide = useWide();
  const [details, setDetails] = useState(false);
  const showDetails = wide && details;
  const [selected, select] = useState<string[]>([]);
  const anchor = useRef('');
  const grid = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<FolderId[]>([win.folder ?? 'pc']);
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [list, setList] = useState(false);
  const [sorted, setSorted] = useState(false);
  const path = !wide && history[index] === 'documents' ? 'home' : history[index];

  const navigate = (id: FolderId) => {
    setHistory((h) => [...h.slice(0, index + 1), id]);
    setIndex((i) => i + 1);
    setQuery('');
  };
  useEffect(() => {
    if (win.folder) {
      setHistory([win.folder]);
      setIndex(0);
      setQuery('');
    }
  }, [win.folder, win.navigation]); // External shortcuts start a fresh navigation history.
  const parent =
    path === 'pc' || path === 'home'
      ? 'home'
      : path === 'portfolio' || path === 'documents'
        ? 'pc'
        : 'portfolio';
  const matchingNotes = documents(
    (s) => wide && s.files.some((f) => !f.deleted && f.name.toLowerCase().includes(query.toLowerCase())),
  );
  const folderItems = folders.filter((f) =>
    (f.name + ' ' + f.description).toLowerCase().includes(query.toLowerCase()),
  );
  if (sorted) folderItems.sort((a, b) => a.name.localeCompare(b.name));
  const ids = folderItems.map((f) => f.id);
  useEffect(() => {
    select([]);
    anchor.current = '';
  }, [path, query, win.navigation]);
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
    if (!wide || (e.target as Element).closest('input,textarea,.doc-list')) return;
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
  const isRoot = ['pc', 'home', 'portfolio'].includes(path);
  const notify = useOS((s) => s.notify);
  return (
    <div className="explorer" onKeyDown={keys}>
      <div className="explorer-address">
        <div className="navigation-buttons">
          <button
            aria-label="Go back"
            disabled={index === 0}
            onClick={() => {
              setIndex((i) => i - 1);
              setQuery('');
            }}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            aria-label="Go forward"
            disabled={index === history.length - 1}
            onClick={() => {
              setIndex((i) => i + 1);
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
        <nav className="breadcrumbs" aria-label="Folder path">
          <button aria-label="This PC" onClick={() => navigate('pc')}>
            <Icon name="pc" size={18} />
            <span>This PC</span>
          </button>
          {path !== 'pc' && path !== 'home' && path !== 'documents' && (
            <>
              <ChevronRight size={13} />
              <button onClick={() => navigate('portfolio')}>Portfolio (D:)</button>
            </>
          )}
          {!isRoot && (
            <>
              <ChevronRight size={13} />
              <span>{folderName(path)}</span>
            </>
          )}
        </nav>
        <label className="explorer-search">
          <Search size={15} />
          <input
            value={query}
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
          <button onClick={() => setSorted((s) => !s)} aria-pressed={sorted}>
            <ArrowDownAZ size={17} />
            <span>{sorted ? 'Name' : 'Sort'}</span>
            <ChevronDown size={12} />
          </button>
        </div>
        {path !== 'documents' && (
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
          <button className={path === 'home' ? 'selected' : ''} onClick={() => navigate('home')}>
            <Home size={16} />
            Home
          </button>
          <button className={path === 'pc' ? 'selected' : ''} onClick={() => navigate('pc')}>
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
          <span className="sidebar-label">PINNED</span>
          {folders
            .filter((f) => ['about', 'projects', 'skills', 'resume', 'contact'].includes(f.id))
            .map((f) => (
              <button
                className={path === f.id ? 'selected' : ''}
                key={f.id}
                onContextMenu={(e) =>
                  menu?.(e, {
                    name: f.name,
                    kind: 'Folder',
                    location: 'Portfolio (D:)',
                    description: f.description,
                    open: () => navigate(f.id),
                  })
                }
                onClick={() => navigate(f.id)}
              >
                <Icon name={f.icon} size={17} folder />
                {f.name}
              </button>
            ))}
          <div className="sidebar-bottom">
            <HardDrive size={14} />
            <span>
              Portfolio (D:)<small>Made for exploring</small>
            </span>
          </div>
        </aside>
        <div
          className="explorer-content"
          key={wide ? path : undefined}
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
                  [sorted ? 'Default order' : 'Sort by name']: () => setSorted(!sorted),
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
              {path === 'home' && !query && (
                <div className="explorer-welcome">
                  <span className="eyebrow">HELLO, VISITOR.</span>
                  <h2>Good to have you here.</h2>
                  <p>A few folders. A lot to discover.</p>
                </div>
              )}
              {path === 'pc' && !query && (
                <>
                  <div className="section-label">
                    <ChevronDown size={15} />
                    Devices and drives <span>(2)</span>
                  </div>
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
                </>
              )}
              <div className="section-label">
                <ChevronDown size={15} />
                {query ? 'Search results' : 'Folders'} <span>({folderItems.length})</span>
              </div>
              {folderItems.length ? (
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
                        });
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
              ) : query && matchingNotes ? null : (
                <Empty
                  title="Nothing matches that search."
                  text="Try another folder name."
                  icon="folder"
                />
              )}
              {wide && (path === 'home' || query) && <Documents query={query} sorted={sorted} />}
            </>
          ) : (
            <FolderContent path={path} query={query} notify={notify} />
          )}
        </div>
      </div>
      <footer className="explorer-status">
        <span>
          {isRoot ? `${folderItems.length} folders` : `${folderName(path)}`}
          {wide && isRoot && <span aria-live="polite">　·　{selected.length} selected</span>}
        </span>
        <span>
          {isRoot
            ? innerWidth < 760
              ? 'Tap a folder to explore'
              : 'Click a folder to explore'
            : path === 'documents'
              ? 'Text documents'
              : 'Portfolio (D:)'}
          <span className="status-separator" />
          Virtual file system
        </span>
      </footer>
    </div>
  );
}

export function FolderContent({
  path,
  query,
  notify,
}: {
  path: FolderId;
  query: string;
  notify: (title: string, message: string) => void;
}) {
  const menu = useItemMenu();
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
            <span className="letter-label">HELLO, WORLD.</span>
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
              <span>Thanks for stopping by.</span>
              <Icon name="sparkles" size={23} />
            </div>
          </div>
          <div className="about-shortcuts">
            <button onClick={() => useOS.getState().open('explorer', 'projects')}>
              Explore projects <ArrowRight size={15} />
            </button>
            <button onClick={() => useOS.getState().open('terminal')}>
              Try the terminal <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
      {path === 'projects' && (
        <div className="project-list">
          {profile.projects
            .filter((p) => matches(p.name + ' ' + p.description + ' ' + p.technologies.join(' ')))
            .map((p, i) => (
              <article
                className="project-card"
                onContextMenu={(e) =>
                  menu?.(e, {
                    name: p.name,
                    kind: 'Project',
                    location: f.name,
                    description: p.description,
                    open: () => {
                      const url = p.url || p.github || p.image;
                      if (url) window.open(url, '_blank', 'noopener,noreferrer');
                      else notify(p.name, p.description);
                    },
                  })
                }
                key={p.name}
              >
                {p.image && <img src={p.image} alt={`${p.name} preview`} />}
                <div className="project-card-copy">
                  <span className="project-number">
                    {String(i + 1).padStart(2, '0')} / SELECTED WORK
                  </span>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <div className="tech-tags">
                    {p.technologies.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  {p.url && (
                    <a target="_blank" rel="noreferrer" href={p.url}>
                      Visit project <ExternalLink size={13} />
                    </a>
                  )}
                  {p.github && (
                    <a target="_blank" rel="noreferrer" href={p.github}>
                      Source code <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          {!profile.projects.some((p) =>
            matches(p.name + ' ' + p.description + ' ' + p.technologies.join(' ')),
          ) && <Empty title="No projects found" text="Try another search." icon="code" />}
        </div>
      )}
      {path === 'skills' &&
        (profile.skills.length ? (
          <div className="skill-list">
            {profile.skills.filter(matches).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        ) : (
          <Empty
            icon="chart"
            title="A toolkit, taking shape."
            text="The skills collection hasn't been added yet. You can explore the technologies behind this portfolio in Projects."
            action={() => useOS.getState().open('explorer', 'projects')}
            actionText="Explore this project"
          />
        ))}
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
                  <h3>{e.title}</h3>
                  <p>{e.detail}</p>
                  {e.url && (
                    <a href={e.url} target="_blank" rel="noreferrer">
                      View certificate <ExternalLink size={14} />
                    </a>
                  )}
                </article>
              ))}
          </div>
        ) : (
          <Empty
            icon="award"
            title="Always room to grow."
            text="Certificates will appear here once added."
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
            title="Good things take time."
            text="This collection of milestones is waiting for its first entries."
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
            <h3>The full picture.</h3>
            <p>A little background, all in one place.</p>
            <a href={profile.resume} target="_blank" rel="noreferrer" className="primary-button">
              <Download size={16} />
              Open resume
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
            <p>A good conversation is always a good start.</p>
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
