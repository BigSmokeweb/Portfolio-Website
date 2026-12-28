import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BatteryFull, Bell, Check, ChevronRight, LockKeyhole, Moon, Power, Search, Settings, Volume2, VolumeX, Wifi, X } from 'lucide-react';
import Entrance from './Entrance';
import Wallpaper from './Wallpaper';
import AppWindow from './Window';
import AppContent from './Apps';
import Icon, { OSMark } from './Icon';
import { appNames, useOS, type AppId } from './store';
import { folders, profile } from './content';
import './desktop-native.css';

type Mode='running'|'shutdown'|'lock';
type Panel='start'|'search'|'system'|'calendar'|null;
const pinned:AppId[]=['explorer','browser','terminal','notes','calculator','settings'];
const shortcuts: {id:AppId|'github'|'linkedin';name:string}[]=[{id:'pc',name:'This PC'},{id:'explorer',name:'File Explorer'},{id:'bin',name:'Recycle Bin'},{id:'terminal',name:'Terminal'},{id:'notes',name:'Notepad'},{id:'github',name:'GitHub'},{id:'linkedin',name:'LinkedIn'}];

export default function App(){
  const [mode,setMode]=useState<Mode>('running');
  const reduced=useOS(s=>s.reducedMotion);
  const shutdown=()=>setMode('shutdown');
  return <div className={reduced?'reduce-motion':''}>
    <Entrance locked={mode==='lock'} shuttingDown={mode==='shutdown'} onShutdown={shutdown}
      onEnter={()=>setMode('running')} onReset={()=>{
        useOS.setState({windows:[],active:null,toast:null,nextZ:10});
        setMode('running');
      }}>
      {mode==='running' && <Desktop onLock={()=>setMode('lock')} onShutdown={shutdown}/>}
    </Entrance>
  </div>;
}

function Desktop({onLock,onShutdown}:{onLock:()=>void;onShutdown:()=>void}){
  const windows=useOS(s=>s.windows),active=useOS(s=>s.active),wallpaper=useOS(s=>s.wallpaper),open=useOS(s=>s.open),notify=useOS(s=>s.notify),toast=useOS(s=>s.toast);
  const [panel,setPanel]=useState<Panel>(null),[query,setQuery]=useState(''),[selected,setSelected]=useState<string|null>(null),[now,setNow]=useState(new Date());
  const [context,setContext]=useState<{x:number;y:number}|null>(null);
  const taskbarStrip=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const strip=taskbarStrip.current;
    if(!strip)return;
    const reveal=()=>{
      const button=strip.querySelector<HTMLElement>('.taskbar-app.active');
      if(button && strip.scrollWidth>strip.clientWidth)
        strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.offsetWidth)/2;
    };
    const observer=new ResizeObserver(reveal);
    observer.observe(strip);
    return ()=>observer.disconnect();
  },[active]);
  const searchField=useRef<HTMLInputElement>(null);
  useEffect(()=>{const id=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id);},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>useOS.setState({toast:null}),6500);return()=>clearTimeout(t);},[toast]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setPanel(null);setContext(null);}if(e.ctrlKey&&e.key===' '&&!taskbarStrip.current?.closest('[inert]')){e.preventDefault();setPanel(p=>p==='search'?null:'search');}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
  useEffect(()=>{if(panel==='search')searchField.current?.focus();},[panel]);
  const launch=(id:AppId|'github'|'linkedin')=>{
    if(id==='github'||id==='linkedin'){if(profile[id])window.open(profile[id],'_blank','noopener,noreferrer');else notify('Not connected yet',`The ${id==='github'?'GitHub':'LinkedIn'} profile hasn't been added.`);}
    else open(id);
    setPanel(null);setContext(null);
  };
  const toggle=(next:Panel)=>{setPanel(p=>p===next?null:next);setContext(null);setQuery('');};
  const clickDesktop=(e:React.MouseEvent)=>{if(!(e.target as HTMLElement).closest('button,input,.app-window,.os-panel')){setSelected(null);setPanel(null);setContext(null);}};
  const appResults=(Object.keys(appNames) as AppId[]).filter(id=>appNames[id].toLowerCase().includes(query.toLowerCase()));
  const folderResults=folders.filter(f=>(f.name+' '+f.description).toLowerCase().includes(query.toLowerCase()));
  const taskbarApps=[...pinned,...windows.map(w=>w.id).filter(id=>!pinned.includes(id))];
  return <main className="desktop" onClick={clickDesktop} onContextMenu={e=>{if(!(e.target as HTMLElement).closest('.app-window,input,textarea')){e.preventDefault();const bounds=e.currentTarget.getBoundingClientRect();
      const scale=bounds.width/e.currentTarget.offsetWidth;
      setContext({x:Math.min((e.clientX-bounds.left)/scale,e.currentTarget.offsetWidth-230),y:Math.min((e.clientY-bounds.top)/scale,e.currentTarget.offsetHeight-220)});setPanel(null);}}}>
    <Wallpaper variant={wallpaper}/>
    <div className="mobile-clock"><span>{now.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}</span><p>{now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p></div>
    <div className="desktop-shortcuts" aria-label="Desktop shortcuts">{shortcuts.map(s=><button key={s.id} className={`desktop-shortcut ${selected===s.id?'selected':''}`} onClick={()=>{setSelected(s.id);launch(s.id);}} title={`Open ${s.name}`}><Icon name={s.id} size={43}/><span>{s.name}</span></button>)}</div>
    {windows.map(win=><AppWindow key={win.id} win={win}><AppContent win={win} onLock={onLock} onShutdown={onShutdown}/></AppWindow>)}
    {context&&<div className="desktop-context os-panel" style={{left:context.x,top:context.y}}><span>YOUR DESKTOP</span><button onClick={()=>{open('explorer','home');setContext(null);}}><Icon name="explorer" size={18}/>Open portfolio<ChevronRight size={14}/></button><button onClick={()=>{open('settings');setContext(null);}}><Settings size={17}/>Personalize</button><div className="context-divider"/><button onClick={()=>{setContext(null);onLock();}}><LockKeyhole size={16}/>Lock screen</button></div>}
    {(panel==='start'||panel==='search')&&<section className={`launcher-panel os-panel ${panel==='search'?'search-panel':''}`} aria-label={panel==='start'?'Start menu':'Search portfolio'}><label className="launcher-search"><Search size={17}/><input ref={searchField} placeholder="Search apps and files" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search apps and folders" autoFocus={panel==='search'}/><kbd>Ctrl Space</kbd></label>
      {query?<div className="search-results"><div className="section-label">Apps <span>{appResults.length}</span></div>{appResults.map(id=><button key={id} onClick={()=>launch(id)}><Icon name={id} size={25}/><span>{appNames[id]}</span><ArrowRight size={14}/></button>)}<div className="section-label">Folders <span>{folderResults.length}</span></div>{folderResults.map(f=><button key={f.id} onClick={()=>{open('explorer',f.id);setPanel(null);}}><Icon name={f.icon} size={25} folder/><span>{f.name}</span><ArrowRight size={14}/></button>)}{!appResults.length&&!folderResults.length&&<p className="no-results">No matches. Try “projects” or “terminal”.</p>}</div>:<><div className="launcher-label"><span>Pinned</span><small></small></div><div className="pinned-grid">{(['explorer','browser','terminal','notes','calculator','settings'] as AppId[]).map(id=><button onClick={()=>launch(id)} key={id}><Icon name={id} size={33}/><span>{appNames[id]}</span></button>)}</div><div className="launcher-label"><span>Recommended</span></div><div className="recommended-folders">{folders.filter(f=>['about','projects'].includes(f.id)).map(f=><button key={f.id} onClick={()=>{open('explorer',f.id);setPanel(null);}}><Icon name={f.icon} size={34} folder/><span><strong>{f.name}</strong><small>{f.description}</small></span><ArrowRight size={15}/></button>)}</div></>}
      <footer className="launcher-footer"><div className="session-user"><span><OSMark size={17}/></span><div>{profile.name}<small>Local account</small></div></div><button onClick={()=>{setPanel(null);onLock();}} aria-label="Lock desktop" title="Lock desktop"><LockKeyhole size={17}/></button><button onClick={()=>{setPanel(null);onShutdown();}} aria-label="Shut down" title="Shut down"><Power size={18}/></button></footer></section>}
    {panel==='system'&&<SystemPanel openSettings={()=>{open('settings');setPanel(null);}} onLock={onLock}/>}
    {panel==='calendar'&&<CalendarPanel now={now}/>}
    {toast&&<aside className="notification os-panel" role="status"><div><span className="notification-icon"><Bell size={18}/></span><strong>{toast.title}</strong><button aria-label="Dismiss notification" onClick={()=>useOS.setState({toast:null})}><X size={15}/></button></div><p>{toast.message}</p><small>PORTFOLIO OS · JUST NOW</small></aside>}
    <footer className="taskbar"><button className={`taskbar-start ${panel==='start'?'selected':''}`} onClick={()=>toggle('start')} aria-label="Open Start menu" aria-expanded={panel==='start'}><OSMark size={25}/></button><button className={`taskbar-search ${panel==='search'?'selected':''}`} onClick={()=>toggle('search')} aria-label="Search portfolio" aria-expanded={panel==='search'}><Search size={18}/><span>Search</span></button><div className="taskbar-divider"/><div ref={taskbarStrip} className="taskbar-apps">{taskbarApps.map(id=>{const w=windows.find(w=>w.id===id);return <button className={`taskbar-app ${w?'running':''} ${active===id&&!w?.minimized?'active':''}`} key={id} aria-label={`Open ${appNames[id]}`} title={appNames[id]} onClick={()=>{setPanel(null);if(w&&active===id&&!w.minimized)useOS.getState().minimize(id);else open(id);}}><Icon name={id} size={28}/><i/></button>;})}</div><div className="taskbar-divider system-divider"/><button className={`system-tray ${panel==='system'?'selected':''}`} onClick={()=>toggle('system')} aria-label="Quick settings" aria-expanded={panel==='system'}><Wifi size={16}/>{useOS(s=>s.sound)?<Volume2 size={16}/>:<VolumeX size={16}/>}<BatteryFull size={19}/></button><button className="taskbar-clock" onClick={()=>toggle('calendar')} aria-label="Open calendar" aria-expanded={panel==='calendar'}><span>{now.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})}</span><small>{now.toLocaleDateString(undefined,{day:'2-digit',month:'2-digit',year:'numeric'})}</small></button><button className="show-desktop" aria-label="Show desktop" title="Show desktop" onClick={()=>{const allMin=windows.every(w=>w.minimized);useOS.setState({active:allMin?windows.at(-1)?.id??null:null,windows:windows.map(w=>({...w,minimized:!allMin}))});setPanel(null);}}/></footer>
  </main>;
}
function SystemPanel({openSettings,onLock}:{openSettings:()=>void;onLock:()=>void}){
  const sound=useOS(s=>s.sound),motion=useOS(s=>s.reducedMotion);
  return <section className="system-panel os-panel" aria-label="Quick settings"><div className="quick-settings"><button className={sound?'on':''} onClick={()=>useOS.getState().setSound(!sound)}>{sound?<Volume2 size={21}/>:<VolumeX size={21}/>}<span>Startup sound</span></button><button className={motion?'on':''} onClick={()=>useOS.getState().setMotion(!motion)}><Moon size={21}/><span>Reduce motion</span></button><button onClick={onLock}><LockKeyhole size={21}/><span>Lock</span></button></div><div className="system-session"><span className="status-dot"/><div><strong>Guest session</strong><small>Your personal space, in the browser.</small></div><Check size={16}/></div><footer><span><BatteryFull size={19}/> Browser-powered</span><button aria-label="Open Settings" onClick={openSettings}><Settings size={18}/></button></footer></section>;
}
function CalendarPanel({now}:{now:Date}){
  const first=new Date(now.getFullYear(),now.getMonth(),1).getDay();
  const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate();
  return <section className="calendar-panel os-panel" aria-label="Calendar"><span className="eyebrow">A MOMENT IN TIME</span><h2>{now.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><div className="calendar-grid">{['S','M','T','W','T','F','S'].map((d,i)=><small key={`day-${i}`}>{d}</small>)}{Array.from({length:first},(_,i)=><span key={`blank-${i}`}/>)}{Array.from({length:days},(_,i)=><span className={i+1===now.getDate()?'today':''} key={i}>{i+1}</span>)}</div><p>{now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p></section>;
}
