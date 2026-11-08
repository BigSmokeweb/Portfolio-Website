import { Monitor, Folder, Trash2, Terminal, FileText, Settings, Calculator, Globe, Github, Linkedin, UserRound, Code2, ChartNoAxesColumnIncreasing, Award, GraduationCap, Sparkles, Mail, File, type LucideIcon } from 'lucide-react';
const glyphs: Record<string, LucideIcon> = { pc: Monitor, explorer: Folder, bin: Trash2, terminal: Terminal, notes: FileText, settings: Settings, calculator: Calculator, browser: Globe, github: Github, linkedin: Linkedin, user: UserRound, code: Code2, chart: ChartNoAxesColumnIncreasing, award: Award, graduation: GraduationCap, sparkles: Sparkles, mail: Mail, file: File, folder: Folder };
export default function Icon({ name, size = 32, folder = false }: { name: string; size?: number; folder?: boolean }) {
  const Glyph = glyphs[name] ?? File;
  if (folder) return <span className="folder-icon" style={{width: size * 1.12, height: size}}><span className="folder-tab"/><span className="folder-front"><Glyph size={size * .43} strokeWidth={1.65}/></span></span>;
  return <span className={`app-icon icon-${name}`} style={{width:size,height:name==='pc'?size*.7:size}}><Glyph size={name === 'github' ? size : size * .72} strokeWidth={name === 'github' ? 1.8 : 1.6}/></span>;
}
export function OSMark({size=24}: {size?:number}) {return <span className="os-mark" aria-hidden="true" style={{width:size,height:size}}><i/><i/><i/><i/></span>;}
