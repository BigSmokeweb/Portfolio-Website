const github = 'https://github.com/BigSmokeweb';
export type Project = {
  repo: string;
  name: string;
  description: string;
  technologies: string[];
  github: string;
  image?: string;
  url?: string;
};
const projects: Project[] = [
  {
    repo: 'Portfolio-Website',
    name: 'Portfolio OS',
    description:
      'Explore a portfolio through a virtual computer with resizable windows, a terminal and locally saved notes. Phones get a separate touch interface.',
    technologies: ['React', 'TypeScript', 'Vite', 'GSAP', 'Zustand'],
    image: '/projects/portfolio.jpg',
  },
  {
    repo: 'Experience-Platform',
    name: 'Journi',
    description:
      'Discover local experiences in Maharashtra and plan a trip with itinerary suggestions and listings from local providers.',
    technologies: ['Next.js', 'TypeScript', 'NestJS', 'Prisma', 'Gemini'],
    image: '/projects/journi.jpg',
    url: 'https://experience-platform-sigma.vercel.app',
  },
  {
    repo: 'KitchenGuard-AI',
    name: 'KitchenGuard AI',
    description:
      'Check kitchen images and video for missing protective equipment and hygiene issues. The detection pipeline can send alerts through Telegram.',
    technologies: ['Python', 'YOLOv11', 'FastAPI', 'JavaScript', 'Telegram'],
    image: '/projects/kitchen.png',
  },
  {
    repo: 'Built_On_It',
    name: 'Built On It',
    description:
      'Developers can share projects, post technical questions in AskDev and discuss solutions with other contributors. Sign-in is required.',
    technologies: ['React', 'Vite', 'Node.js', 'Express', 'TiDB'],
    image: '/projects/built.jpg',
    url: 'https://built-on-it-sies-1.onrender.com',
  },
  {
    repo: 'MyCinemaList',
    name: 'MyCinemaList',
    description:
      'Keep a film diary, track a watchlist, write reviews and organize movies into custom lists using TMDB data.',
    technologies: ['JavaScript', 'FastAPI', 'SQLAlchemy', 'SQLite', 'TMDB'],
    image: '/projects/cinema.jpg',
    url: 'https://my-cinema-list-ten.vercel.app',
  },
  {
    repo: 'AutoQA',
    name: 'AutoQA',
    description:
      'Run website checks in a browser and review broken links, slow pages, console errors and failed network requests.',
    technologies: ['Python', 'FastAPI', 'Playwright', 'Redis', 'PostgreSQL'],
  },
  {
    repo: 'Linkedln_Outreach',
    name: 'Lead Desk',
    description:
      'Import leads from CSV, manage a shared sales pipeline and draft outreach with Gemini. The public demo uses sample leads.',
    technologies: ['React', 'TypeScript', 'ASP.NET Core', 'Gemini'],
    image: '/projects/lead.jpg',
    url: 'https://bigsmokeweb.github.io/Linkedln_Outreach/',
  },
  {
    repo: 'Hospital-Booking',
    name: 'AarogyaCare',
    description:
      'Search for doctors and book appointments. The scheduling service prevents double bookings, limits appointments and calculates refunds.',
    technologies: ['Python', 'Flask', 'SQLite', 'pytest'],
  },
  {
    repo: 'Dev-Vault',
    name: 'DevVault',
    description:
      'Browse student projects by technology, explore tutorials and find code examples in a student project showcase.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    image: '/projects/devvault.jpg',
    url: 'https://dev-vault-sies.vercel.app',
  },
  {
    repo: 'BBQ-Nation-Frontend',
    name: 'BBQ Nation Frontend',
    description:
      'Browse restaurant menus, offers and locations, then explore the table reservation and catering interfaces.',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    image: '/projects/bbq.jpg',
    url: 'https://restaurant-beta-dusky.vercel.app',
  },
  {
    repo: 'Water_Quality',
    name: 'Water Quality',
    description:
      'Explore Johnstone River water quality measurements through interactive charts and forecasts based on historical readings.',
    technologies: ['Python', 'Streamlit', 'pandas', 'Plotly'],
  },
  {
    repo: 'Scroll_Invitation',
    name: 'Scroll Invitation',
    description: 'Scroll through a sequence of frames to reveal an animated event invitation.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    image: '/projects/scroll.jpg',
    url: 'https://scroll-invitation.vercel.app',
  },
  {
    repo: 'just-my-holiday',
    name: 'Just My Holiday',
    description:
      'A villa event landing page with a countdown, schedule, animated background and booking links.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    image: '/projects/holiday.jpg',
    url: 'https://just-my-holiday.vercel.app',
  },
  {
    repo: 'Student',
    name: 'Student Record Management',
    description:
      'Manage student records in a Java console application. A Jenkins pipeline runs tests, builds the package and archives it.',
    technologies: ['Java 21', 'Maven', 'JUnit 5', 'Jenkins'],
  },
  {
    repo: 'Web-Technology',
    name: 'Web Technology Labs',
    description:
      'A collection of 18 exercises covering form validation, asynchronous JavaScript, database operations and PHP sessions.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Express', 'MongoDB', 'PHP', 'MySQL'],
  },
].map((p) => ({ ...p, github: github + '/' + p.repo }));

// Add your real information here. Empty fields stay explicitly unconfigured in the UI.
export const profile = {
  name: 'Milind',
  monitorTitle: 'Portfolio',
  monitorSubtitle: 'Milind Portfolio',
  greeting: 'A little more personal.',
  introduction:
    'Welcome to my corner of the internet. Look around, open a folder, or take the terminal for a spin.',
  bio: '',
  email: '',
  github,
  linkedin: '',
  resume: '',
  skills: [] as string[],
  education: [] as { title: string; detail: string; year: string }[],
  certificates: [] as { title: string; detail: string; url?: string }[],
  achievements: [] as string[],
  projects,
};

export type ProjectPath = `project:${string}`;
export type FolderId =
  | ProjectPath
  | 'documents'
  | 'home'
  | 'pc'
  | 'portfolio'
  | 'about'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certificates'
  | 'achievements'
  | 'resume'
  | 'contact';
export const folders: { id: FolderId; name: string; description: string; icon: string }[] = [
  { id: 'about', name: 'About Me', description: 'The person behind the screen', icon: 'user' },
  { id: 'projects', name: 'Projects', description: 'Ideas brought to life', icon: 'code' },
  { id: 'skills', name: 'Skills', description: 'Tools of the trade', icon: 'chart' },
  { id: 'resume', name: 'Resume', description: 'The bigger picture', icon: 'file' },
  { id: 'certificates', name: 'Certificates', description: 'Learning along the way', icon: 'award' },
  { id: 'education', name: 'Education', description: 'Where it started', icon: 'graduation' },
  {
    id: 'achievements',
    name: 'Achievements',
    description: 'Milestones worth keeping',
    icon: 'sparkles',
  },
  { id: 'contact', name: 'Contact', description: 'Start a conversation', icon: 'mail' },
];
export const folderName = (id: FolderId) =>
  projectAt(id)?.name ??
  (id === 'documents'
    ? 'Documents'
    : id === 'pc'
      ? 'This PC'
      : id === 'home'
        ? 'Home'
        : id === 'portfolio'
          ? 'Portfolio (D:)'
          : (folders.find((f) => f.id === id)?.name ?? id));

export const welcomeNote = `Hello, visitor.\n\nWelcome to Portfolio OS.\n\nThis is a small space built to be explored. Open This PC to browse the portfolio, or type “help” in Terminal to find your way around.\n\nA few things to try:\n  • Drag a window by its title bar.\n  • Double-click the title bar to maximize.\n  • Use the taskbar to switch between apps.\n  • Change your wallpaper in Settings.\n\nThis notepad is yours to write in. Notes stay in this browser.\n\nMake yourself at home.\n`;

export function projectPath(p: Project): ProjectPath {
  return `project:${p.repo}`;
}
export function projectAt(id: FolderId) {
  return projects.find((p) => projectPath(p) === id);
}
export function searchProjects(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  return projects.filter((p) => {
    const text = [p.name, p.repo, p.description, ...p.technologies].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
export function resolveProject(query: string) {
  const key = query.trim().toLowerCase();
  if (!key) return;
  const matches = searchProjects(key);
  return (
    matches.find((p) => [p.name, p.repo].some((n) => n.toLowerCase() === key)) ??
    (matches.length === 1 ? matches[0] : undefined)
  );
}
