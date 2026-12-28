// Add your real information here. Empty fields stay explicitly unconfigured in the UI.
export const profile = {
  name: 'Milind',
  monitorTitle: 'Portfolio',
  monitorSubtitle: 'Milind Portfolio',
  greeting: 'A little more personal.',
  introduction: 'Welcome to my corner of the internet. Look around, open a folder, or take the terminal for a spin.',
  bio: '',
  email: '',
  github: '',
  linkedin: '',
  resume: '',
  skills: [] as string[],
  education: [] as { title: string; detail: string; year: string }[],
  certificates: [] as { title: string; detail: string; url?: string }[],
  achievements: [] as string[],
  projects: [{ name: 'Portfolio OS', description: 'The space you are exploring right now. A cinematic desk entrance opens into a functional virtual desktop, complete with a file system, terminal, and small everyday applications.', technologies: ['React', 'TypeScript', 'Vite', 'GSAP', 'CSS'], image: '/assets/desk-scene.png' }] as { name: string; description: string; technologies: string[]; url?: string; github?: string; image?: string }[],
};

export type FolderId = 'documents' | 'home' | 'pc' | 'portfolio' | 'about' | 'projects' | 'skills' | 'education' | 'certificates' | 'achievements' | 'resume' | 'contact';
export const folders: { id: FolderId; name: string; description: string; icon: string }[] = [
  { id: 'about', name: 'About Me', description: 'The person behind the screen', icon: 'user' },
  { id: 'projects', name: 'Projects', description: 'Ideas brought to life', icon: 'code' },
  { id: 'skills', name: 'Skills', description: 'Tools of the trade', icon: 'chart' },
  { id: 'resume', name: 'Resume', description: 'The bigger picture', icon: 'file' },
  { id: 'certificates', name: 'Certificates', description: 'Learning along the way', icon: 'award' },
  { id: 'education', name: 'Education', description: 'Where it started', icon: 'graduation' },
  { id: 'achievements', name: 'Achievements', description: 'Milestones worth keeping', icon: 'sparkles' },
  { id: 'contact', name: 'Contact', description: 'Start a conversation', icon: 'mail' },
];
export const folderName = (id: FolderId) => id==='documents'?'Documents':id === 'pc' ? 'This PC' : id === 'home' ? 'Home' : id === 'portfolio' ? 'Portfolio (D:)' : folders.find(f => f.id === id)?.name ?? id;

export const welcomeNote = `Hello, visitor.\n\nWelcome to Portfolio OS.\n\nThis is a small space built to be explored. Open This PC to browse the portfolio, or type “help” in Terminal to find your way around.\n\nA few things to try:\n  • Drag a window by its title bar.\n  • Double-click the title bar to maximize.\n  • Use the taskbar to switch between apps.\n  • Change your wallpaper in Settings.\n\nThis notepad is yours to write in. Notes stay in this browser.\n\nMake yourself at home.\n`;
