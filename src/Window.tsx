import { useEffect, useRef } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import { appNames, useOS, type WindowState } from './store';
import Icon from './Icon';

export default function AppWindow({win,children}:{win:WindowState;children:React.ReactNode}) {
  const focus=useOS(s=>s.focus), close=useOS(s=>s.close), minimize=useOS(s=>s.minimize), maximize=useOS(s=>s.maximize), patch=useOS(s=>s.patch);
  const active=useOS(s=>s.active===win.id);
  const el=useRef<HTMLElement>(null);
  const drag=useRef<{type:'move'|'resize';x:number;y:number;start:WindowState}|null>(null);
  const mobile=window.innerWidth<760;
  useEffect(()=> {
    const clamp=()=>{const w=useOS.getState().windows.find(w=>w.id===win.id);if(!w||w.maximized)return;patch(win.id,{x:Math.max(0,Math.min(w.x,innerWidth-140)),y:Math.max(0,Math.min(w.y,innerHeight-120)),width:Math.min(w.width,innerWidth-20),height:Math.min(w.height,innerHeight-90)});};
    window.addEventListener('resize',clamp);return()=>window.removeEventListener('resize',clamp);
  },[win.id,patch]);
  const start=(e:React.PointerEvent,type:'move'|'resize')=>{
    if(e.button!==0 || win.maximized || mobile)return;
    if((e.target as HTMLElement).closest('button'))return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={type,x:e.clientX,y:e.clientY,start:{...win}};
  };
  const move=(e:React.PointerEvent)=>{
    const d=drag.current;if(!d)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(d.type==='move')patch(win.id,{x:Math.max(0,Math.min(d.start.x+dx,innerWidth-100)),y:Math.max(0,Math.min(d.start.y+dy,innerHeight-110))});
    else patch(win.id,{width:Math.max(Math.min(340,innerWidth-20),Math.min(d.start.width+dx,innerWidth-win.x-10)),height:Math.max(280,Math.min(d.start.height+dy,innerHeight-win.y-90))});
  };
  return <section ref={el} role="region" aria-label={`${appNames[win.id]} window`} className={`app-window ${active?'is-active':''} ${win.maximized?'is-maximized':''} ${win.minimized?'is-minimized':''} app-${win.id}`} onPointerDown={()=>focus(win.id)} style={{left:win.x,top:win.y,width:win.width,height:win.height,zIndex:win.z}}>
    <header className="window-titlebar" onPointerDown={e=>start(e,'move')} onPointerMove={move} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onDoubleClick={e=>{if(!(e.target as HTMLElement).closest('button'))maximize(win.id);}}><div className="window-tab"><Icon name={win.id} size={20}/><span>{appNames[win.id]}</span><span className="window-tab-dot"/></div><div className="window-controls"><button onClick={()=>minimize(win.id)} aria-label={`Minimize ${appNames[win.id]}`}><Minus size={15}/></button><button onClick={()=>maximize(win.id)} aria-label={`${win.maximized?'Restore':'Maximize'} ${appNames[win.id]}`}>{win.maximized?<Copy size={12}/>:<Square size={12}/>}</button><button className="window-close" onClick={()=>close(win.id)} aria-label={`Close ${appNames[win.id]}`}><X size={17}/></button></div></header>
    <div className="window-body">{children}</div>
    {!win.maximized&&<div role="separator" aria-label={`Resize ${appNames[win.id]}`} className="resize-handle" onPointerDown={e=>start(e,'resize')} onPointerMove={move} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}/>}
  </section>;
}
