import {Documents,NoteEditor} from './Documents';
import {useWide} from './DesktopIcons';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCheck, ChevronRight, Delete, Download, ExternalLink, Globe, LockKeyhole, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { folders, profile, welcomeNote } from './content';
import { appNames, useOS, type AppId, type WindowState } from './store';
import Icon, { OSMark } from './Icon';
import Explorer, { Empty } from './Explorer';
import { calculate } from './calculator';

export default function AppContent({win,onLock,onShutdown}:{win:WindowState;onLock:()=>void;onShutdown:()=>void}) {
  const wide=useWide();
  if(wide&&win.id==='notes')return <NoteEditor/>;
  if(wide&&win.id==='bin')return <Documents bin/>;
  if(win.id==='pc'||win.id==='explorer')return <Explorer win={win}/>;
  if(win.id==='terminal')return <TerminalApp/>;
  if(win.id==='notes')return <Notes/>;
  if(win.id==='calculator')return <CalculatorApp/>;
  if(win.id==='settings')return <SettingsApp onLock={onLock} onShutdown={onShutdown}/>;
  if(win.id==='browser')return <BrowserApp/>;
  return <div className="bin-app"><div className="bin-toolbar"><Icon name="bin" size={19}/><span>Recycle Bin</span><span>0 items</span></div><Empty icon="bin" title="A clean slate." text="Nothing here. Sometimes that's a good thing."/><footer>Only virtual files live here. Your device files stay on your device.</footer></div>;
}
type TerminalLine={kind:'input'|'output'|'accent'|'error';text:string};
function TerminalApp(){
  const [lines,setLines]=useState<TerminalLine[]>([{kind:'accent',text:'Portfolio OS [Version 1.0]'}, {kind:'output',text:'A familiar prompt. A few new possibilities.\nType help to get started.\n'}]);
  const [input,setInput]=useState(''),[history,setHistory]=useState<string[]>([]),[histPos,setHistPos]=useState(0),[cwd,setCwd]=useState('Portfolio');
  const area=useRef<HTMLDivElement>(null),field=useRef<HTMLInputElement>(null);
  const open=useOS(s=>s.open),notify=useOS(s=>s.notify);
  useEffect(()=>{area.current?.scrollTo({top:area.current.scrollHeight,behavior:'instant'});},[lines]);
  const command=(raw:string)=>{
    const value=raw.trim();if(!value)return;
    const [cmd,...args]=value.split(/\s+/);const arg=args.join(' ');
    const next:TerminalLine[]=[...lines,{kind:'input',text:`C:\\Users\\${cwd}> ${value}`}];
    const out=(text:string,kind:TerminalLine['kind']='output')=>next.push({kind,text});
    switch(cmd.toLowerCase()){
      case 'help':out('AVAILABLE COMMANDS','accent');out('  about           A small introduction\n  projects        Explore selected work\n  skills          Browse the toolkit\n  resume          Open the resume folder\n  contact         Find a way to connect\n  ls / dir        List portfolio folders\n  cd <folder>     Browse a folder\n  pwd             Show the current location\n  open <app>      Open an application\n  theme <name>    violet · blue · midnight\n  whoami          About this session\n  date            Your local date and time\n  echo <text>     Say something\n  history         Your commands this session\n  clear           A fresh start');break;
      case 'about':out(profile.introduction);if(profile.bio)out(profile.bio);open('explorer','about');break;
      case 'projects':out(profile.projects.map(p=>`  ${p.name} — ${p.technologies.join(', ')}`).join('\n')||'No projects added yet.');open('explorer','projects');break;
      case 'skills':out(profile.skills.length?profile.skills.join(' · '):'The skills collection has not been added yet.');open('explorer','skills');break;
      case 'resume':case 'contact':open('explorer',cmd.toLowerCase() as 'resume'|'contact');out(`Opening ${cmd.toLowerCase()}…`);break;
      case 'ls':case 'dir':out(folders.map(f=>`  <DIR>  ${f.name}`).join('\n'));break;
      case 'cd':{const f=folders.find(f=>f.id===arg.toLowerCase()||f.name.toLowerCase()===arg.toLowerCase());if(arg==='..'||arg==='/'){setCwd('Portfolio');out('Returned to Portfolio (D:).');}else if(f){setCwd(`Portfolio\\${f.name}`);open('explorer',f.id);out(`Opened ${f.name}.`);}else out(`Folder not found: ${arg||'(enter a folder name)'}`,'error');break;}
      case 'pwd':out(`C:\\Users\\${cwd}`);break;
      case 'whoami':out('Guest\nYou are exploring a browser-based portfolio. No account required.');break;
      case 'date':out(new Date().toLocaleString(undefined,{dateStyle:'full',timeStyle:'medium'}));break;
      case 'echo':out(arg);break;
      case 'history':out([...history,value].map((v,i)=>`  ${i+1}  ${v}`).join('\n'));break;
      case 'clear':setLines([]);setInput('');setHistory(h=>[...h,value]);setHistPos(history.length+1);return;
      case 'theme':if(['violet','blue','midnight'].includes(arg)){useOS.getState().setWallpaper(arg as 'violet'|'blue'|'midnight');out(`Wallpaper changed to ${arg}.`);}else out('Choose violet, blue, or midnight.','error');break;
      case 'open':{const aliases:Record<string,AppId>={explorer:'explorer',files:'explorer',pc:'pc',terminal:'terminal',notepad:'notes',notes:'notes',settings:'settings',calculator:'calculator',browser:'browser',bin:'bin'};if(aliases[arg.toLowerCase()]){open(aliases[arg.toLowerCase()]);out(`Opening ${appNames[aliases[arg.toLowerCase()]]}…`);}else out('Apps: explorer, pc, terminal, notepad, settings, calculator, browser, bin','error');break;}
      case 'github':case 'linkedin':{const url=profile[cmd.toLowerCase() as 'github'|'linkedin'];if(url)window.open(url,'_blank','noopener,noreferrer');else notify('Not connected yet',`The ${cmd} profile hasn't been added.`);out(url?`Opening ${cmd}…`:`${cmd} profile is not connected yet.`);break;}
      default:out(`Command not found: ${cmd}\nType help to see what's possible.`,'error');
    }
    setLines(next);setHistory(h=>[...h,value]);setHistPos(history.length+1);setInput('');
  };
  return <div className="terminal-app"><div className="terminal-info"><span><span className="status-dot"/> LOCAL SESSION</span><span>PowerShell-inspired</span></div><div className="terminal-output" ref={area} onClick={()=>{if(!window.getSelection()?.toString())field.current?.focus();}}>{lines.map((line,i)=><div className={`terminal-line terminal-${line.kind}`} key={i}>{line.text}</div>)}<form className="terminal-prompt" onSubmit={e=>{e.preventDefault();command(input);}}><label htmlFor="terminal-command">C:\Users\{cwd}&gt;</label><input id="terminal-command" ref={field} value={input} onChange={e=>setInput(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Terminal command" onKeyDown={e=>{if(e.key==='ArrowUp'){e.preventDefault();const n=Math.max(0,histPos-1);setHistPos(n);setInput(history[n]??'');}if(e.key==='ArrowDown'){e.preventDefault();const n=Math.min(history.length,histPos+1);setHistPos(n);setInput(history[n]??'');}}}/></form></div><div className="terminal-suggestions">{['help','projects','about','ls'].map(c=><button key={c} onClick={()=>command(c)}>{c}<ChevronRight size={11}/></button>)}<span>↑ ↓ command history</span></div></div>;
}
function Notes(){
  const note=useOS(s=>s.note),setNote=useOS(s=>s.setNote);
  const value=note??welcomeNote;
  const [saved,setSaved]=useState(true);
  useEffect(()=>{if(saved)return;const t=setTimeout(()=>setSaved(true),500);return()=>clearTimeout(t);},[saved,value]);
  const download=()=>{const url=URL.createObjectURL(new Blob([value],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='my-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  return <div className="notes-app"><div className="notes-toolbar"><span><span className="note-file-dot"/> welcome.txt</span><button onClick={download}><Download size={14}/>Save a copy</button></div><textarea aria-label="Notepad text" value={value} onChange={e=>{setNote(e.target.value);setSaved(false);}} spellCheck={false}/><footer><span>{value.length} characters<span className="status-separator"/>{value.split('\n').length} lines</span><span><CheckCheck size={13}/>{saved?'Saved in this browser':'Saving…'}</span><span>UTF-8</span></footer></div>;
}
function CalculatorApp(){
  const [expression,setExpression]=useState(''),[result,setResult]=useState('0'),[done,setDone]=useState(false),[error,setError]=useState('');
  const press=(key:string)=>{
    setError('');
    if(key==='C'){setExpression('');setResult('0');setDone(false);return;}
    if(key==='⌫'){setExpression(e=>e.slice(0,-1));setDone(false);return;}
    if(key==='±'){setExpression(e=>e?`-(${e})`:'-');setDone(false);return;}
    if(key==='='){try{const n=calculate(expression);setResult(String(n));setDone(true);}catch(e){setError((e as Error).message);}return;}
    if(done){setExpression(/^[\d.]$/.test(key)?key:result+key);setDone(false);}else setExpression(e=>e+key);
  };
  return <div className="calculator-app" tabIndex={0} onKeyDown={e=>{if(/^[\d.+*/()%\-]$/.test(e.key)){e.preventDefault();press(e.key);}else if(e.key==='Enter'||e.key==='='){e.preventDefault();press('=');}else if(e.key==='Backspace'){e.preventDefault();press('⌫');}else if(e.key==='Escape'){e.preventDefault();press('C');}}}><div className="calculator-heading"><SlidersHorizontal size={15}/><span>Standard</span></div><div className="calculator-display"><span>{done?`${expression} =`:' '}</span><output aria-live="polite">{error||(done?result:expression.replaceAll('*','×').replaceAll('/','÷'))||'0'}</output></div><div className="calculator-grid">{['%','C','⌫','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','='].map(k=><button key={k} className={`${/^\d$|^\.$/.test(k)?'number-key':'operator-key'} ${k==='='?'equals-key':''}`} onClick={()=>press(k==='÷'?'/':k==='×'?'*':k==='−'?'-':k)} aria-label={k==='⌫'?'Backspace':k==='C'?'Clear calculator':k==='='?'Equals':k}>{k==='⌫'?<Delete size={19}/>:k}</button>)}</div><p className="calculator-footnote">A little clarity, one calculation at a time.</p></div>;
}
function SettingsApp({onLock,onShutdown}:{onLock:()=>void;onShutdown:()=>void}){
  const wide=useWide();
  const wallpaper=useOS(s=>s.wallpaper),setWallpaper=useOS(s=>s.setWallpaper),motion=useOS(s=>s.reducedMotion),setMotion=useOS(s=>s.setMotion),sound=useOS(s=>s.sound),setSound=useOS(s=>s.setSound);
  return <div className="settings-app"><div className="settings-heading"><div className="settings-avatar"><OSMark size={25}/></div><div><h2>Make it yours.</h2><p>A few small ways to feel at home.</p></div><span className="version-tag">OS 1.0</span></div><section><div className="section-label">Personalization</div><h3>Choose your atmosphere</h3><div className="wallpaper-options">{(['violet','blue','midnight'] as const).map(w=><button className={`wallpaper-swatch swatch-${w} ${wallpaper===w?'selected':''}`} aria-pressed={wallpaper===w} key={w} onClick={()=>setWallpaper(w)}><span className="swatch-art"/>{wallpaper===w&&<Check size={17}/>}<strong>{w==='violet'?'Violet hour':w==='blue'?'Blue dusk':'Midnight'}</strong></button>)}</div></section><section><div className="section-label">Experience</div><SettingToggle checked={motion} change={setMotion} title="Reduce motion" description="Use shorter, gentler transitions."/><SettingToggle checked={sound} change={setSound} title={wide?"System sounds":"Startup sound"} description={wide?"Quiet sounds for power, apps and notifications.":"A quiet note when the computer powers on."}/></section><section><div className="section-label">Your session</div><div className="session-actions"><button onClick={onLock}><LockKeyhole size={17}/><span>Lock screen</span><ChevronRight size={15}/></button><button onClick={onShutdown}><Icon name="pc" size={19}/><span>Shut down</span><ChevronRight size={15}/></button></div></section><div className="privacy-note"><ShieldCheck size={18}/><p>Your notes and preferences stay in this browser.<br/>This desktop doesn't access your device's files.</p></div></div>;
}
function SettingToggle({checked,change,title,description}:{checked:boolean;change:(v:boolean)=>void;title:string;description:string}){return <div className="setting-row"><div><strong>{title}</strong><p>{description}</p></div><button role="switch" aria-checked={checked} aria-label={title} className={`toggle ${checked?'on':''}`} onClick={()=>change(!checked)}><i/></button></div>;}
function BrowserApp(){
  const [address,setAddress]=useState(''),[query,setQuery]=useState('');
  const notify=useOS(s=>s.notify);
  const visit=(raw:string)=>{try{const url=new URL(/^https?:\/\//i.test(raw)?raw:`https://${raw}`);if(!['https:','http:'].includes(url.protocol)||!url.hostname.includes('.'))throw Error();window.open(url.href,'_blank','noopener,noreferrer');notify('Opened in a new tab',url.hostname);}catch{notify('Check that address','Enter a complete website address, such as https://example.com.');}};
  return <div className="browser-app"><form className="browser-address" onSubmit={e=>{e.preventDefault();if(address)visit(address);}}><Globe size={15}/><input aria-label="Website address" placeholder="Enter a website address" value={address} onChange={e=>setAddress(e.target.value)}/><button aria-label="Open website" type="submit"><ArrowRight size={16}/></button></form><div className="browser-home"><OSMark size={38}/><span className="eyebrow">A WINDOW TO THE WEB</span><h2>Where to next?</h2><p>Find a folder. Follow an idea.</p><form className="browser-search" onSubmit={e=>{e.preventDefault();const match=folders.find(f=>(f.id+' '+f.name).toLowerCase().includes(query.toLowerCase()));if(query&&match)useOS.getState().open('explorer',match.id);else notify('No matching folder','Try about, projects, skills, resume, or contact.');}}><Search size={18}/><input aria-label="Find a portfolio folder" placeholder="Find something in this portfolio" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" onClick={()=>setQuery('')} aria-label="Clear folder search"><X size={14}/></button>}<button type="submit" aria-label="Find folder"><ArrowRight size={17}/></button></form><div className="browser-favorites">{[{name:'Projects',icon:'explorer',action:()=>useOS.getState().open('explorer','projects')},{name:'GitHub',icon:'github',action:()=>profile.github?visit(profile.github):notify('Not connected yet','The GitHub profile has not been added.')},{name:'LinkedIn',icon:'linkedin',action:()=>profile.linkedin?visit(profile.linkedin):notify('Not connected yet','The LinkedIn profile has not been added.')},{name:'Say hello',icon:'mail',action:()=>useOS.getState().open('explorer','contact')}].map(f=><button key={f.name} onClick={f.action}><Icon name={f.icon} size={36}/><span>{f.name}</span></button>)}</div><small><ExternalLink size={12}/> External websites open in a new browser tab.</small></div></div>;
}
