import { useLayoutEffect, useRef, useState } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import { appNames, useOS, type WindowState } from './store';
import { fitWindow, resizeWindow } from './window-layout';
import Icon from './Icon';

const getViewport = () => ({width:innerWidth,height:innerHeight});

export default function AppWindow({win,children}:{win:WindowState;children:React.ReactNode}) {
  const focus=useOS(s=>s.focus), close=useOS(s=>s.close), minimize=useOS(s=>s.minimize), maximize=useOS(s=>s.maximize), patch=useOS(s=>s.patch);
  const active=useOS(s=>s.active===win.id);
  const el=useRef<HTMLElement>(null);
  const drag=useRef<{type:'move'|'resize';scale:number;x:number;y:number;start:ReturnType<typeof fitWindow>}|null>(null);
  // Fit at render time so rotating back restores the user's window arrangement.
  const [viewport,setViewport]=useState(getViewport);
  const bounds=fitWindow(win, viewport);
  const mobile=innerWidth<760;
  useLayoutEffect(()=>{
    const desktop=el.current!.parentElement!;
    const update=()=>setViewport({width:desktop.clientWidth,height:desktop.clientHeight});
    const observer=new ResizeObserver(update);
    observer.observe(desktop);
    update();
    return ()=>observer.disconnect();
  },[]);
  const start=(e:React.PointerEvent,type:'move'|'resize')=>{
    if(e.button!==0 || win.maximized || mobile)return;
    if((e.target as HTMLElement).closest('button'))return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
    const desktop=el.current!.parentElement!;
    drag.current={type,scale:desktop.getBoundingClientRect().width/desktop.offsetWidth,x:e.clientX,y:e.clientY,start:bounds};
  };
  const move=(e:React.PointerEvent)=>{
    const d=drag.current;if(!d)return;
    const dx=(e.clientX-d.x)/d.scale,dy=(e.clientY-d.y)/d.scale;
    patch(win.id,d.type==='move'
      ? fitWindow({...d.start,x:d.start.x+dx,y:d.start.y+dy},viewport)
      : resizeWindow(d.start,dx,dy,viewport));
  };
  return <section ref={el} role="region" aria-label={`${appNames[win.id]} window`} className={`app-window ${active?'is-active':''} ${win.maximized?'is-maximized':''} ${win.minimized?'is-minimized':''} app-${win.id}`} onPointerDown={()=>focus(win.id)} style={{left:bounds.x,top:bounds.y,width:bounds.width,height:bounds.height,zIndex:win.z}}>
    <header className="window-titlebar" onPointerDown={e=>start(e,'move')} onPointerMove={move} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onDoubleClick={e=>{if(!mobile&&!(e.target as HTMLElement).closest('button'))maximize(win.id);}}><div className="window-tab"><Icon name={win.id} size={20}/><span>{appNames[win.id]}</span><button className="window-tab-close" onClick={()=>close(win.id)} aria-label={`Close ${appNames[win.id]} tab`}><X size={13}/></button></div><div className="window-controls"><button onClick={()=>minimize(win.id)} aria-label={`Minimize ${appNames[win.id]}`}><Minus size={15}/></button><button onClick={()=>maximize(win.id)} aria-label={`${win.maximized?'Restore':'Maximize'} ${appNames[win.id]}`}>{win.maximized?<Copy size={12}/>:<Square size={12}/>}</button><button className="window-close" onClick={()=>close(win.id)} aria-label={`Close ${appNames[win.id]}`}><X size={17}/></button></div></header>
    <div className="window-body">{children}</div>
    {!win.maximized&&<div role="separator" aria-label={`Resize ${appNames[win.id]}`} className="resize-handle" onPointerDown={e=>start(e,'resize')} onPointerMove={move} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}/>}
  </section>;
}
