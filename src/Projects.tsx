import { ArrowLeft, ChevronRight, Code2, ExternalLink, Github } from 'lucide-react';
import { projectPath, searchProjects, type FolderId, type Project } from './content';
import { useItemMenu } from './DesktopMenu';
import './projects.css';
type Navigate = (id: FolderId) => void;
export function Projects({
  query,
  navigate,
  sorted = false,
}: {
  query: string;
  navigate: Navigate;
  sorted?: boolean;
}) {
  const menu = useItemMenu();
  const rows = searchProjects(query);
  if (sorted) rows.sort((a, b) => a.name.localeCompare(b.name));
  if (!rows.length) return <p role="status">No projects match this search.</p>;
  return (
    <div className="work-list">
      {rows.map((p) => {
        const open = () => navigate(projectPath(p));
        return (
          <button
            className="work-row"
            key={p.repo}
            onClick={open}
            onContextMenu={(e) =>
              menu?.(e, {
                name: p.name,
                kind: 'Project',
                location: 'Projects',
                description: p.description,
                open,
              })
            }
          >
            {p.image ? (
              <img loading="lazy" src={p.image} alt="" />
            ) : (
              <span className="work-code">
                <Code2 />
              </span>
            )}
            <span>
              <strong>{p.name}</strong>
              <span className="work-summary">{p.description}</span>
              <small>{p.technologies.join(' · ')}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        );
      })}
    </div>
  );
}
export function ProjectDetail({ project: p, navigate }: { project: Project; navigate: Navigate }) {
  return (
    <article className="work-detail">
      <button onClick={() => navigate('projects')}>
        <ArrowLeft size={17} />
        All projects
      </button>
      <h2>{p.name}</h2>
      <p>{p.description}</p>
      <div className="tech-tags">
        {p.technologies.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="work-links">
        <a href={p.github} target="_blank" rel="noopener noreferrer">
          <Github size={17} />
          Source code
        </a>
        {p.url && (
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} />
            Live demo
          </a>
        )}
      </div>
      <div className="work-notes">
        {p.sections.map(({ heading, body }) => (
          <section key={heading}>
            <h3>{heading}</h3>
            <p>{body}</p>
          </section>
        ))}
      </div>
      {p.image && <img src={p.image} alt={p.name + ' screenshot'} />}
    </article>
  );
}
