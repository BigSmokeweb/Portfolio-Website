import { useCallback, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { desktopFrame, screenCamera, type Rect } from './scene-geometry';

export function useScreenScroll({camera,screen,preview,container,locked,reduced,shuttingDown,onReset,onLive,viewport}:{
  camera: React.RefObject<HTMLDivElement|null>;
  preview: React.RefObject<HTMLDivElement|null>;
  screen: React.RefObject<HTMLDivElement|null>;
  container: React.RefObject<HTMLDivElement|null>;
  locked:boolean; reduced:boolean; shuttingDown:boolean;
  onReset:()=>void; onLive:(value:boolean)=>void;
  viewport:{width:number;height:number};
}) {
  const callbacks=useRef({onReset,onLive});
  callbacks.current={onReset,onLive};
  const drive=useRef<gsap.core.Tween|null>(null);
  const progress=useRef(0);
  const live=useRef(false);
  const travel=useCallback(()=>Math.max(1,(container.current?.offsetHeight ?? innerHeight)-innerHeight),[container]);
  const goToScreen=useCallback(()=>{
    if(locked || shuttingDown || drive.current?.isActive())return;
    const state={y:scrollY/travel()};
    drive.current=gsap.to(state,{y:1,duration:reduced ? .1 : Math.max(.22,1.15*(1-state.y)),
      ease:'power2.inOut',onUpdate:()=>window.scrollTo(0,state.y*travel())});
  },[locked,shuttingDown,reduced,travel]);

  useLayoutEffect(()=>{
    if(!preview.current||!camera.current||!screen.current||!container.current)return;
    const layer=preview.current;
    const element=camera.current;
    const measure=()=>{
      gsap.set(element,{scale:1,x:0,y:0,lazy:false});
      return screen.current!.getBoundingClientRect();
    };
    let rect:Rect=measure();
    let distance=travel();
    const paint=(p:number)=>{
      const zoom=reduced ? (p===1?1:0) : p;
      gsap.set(element,screenCamera(rect,viewport,zoom));
      const frame=desktopFrame(rect,viewport,zoom);
      gsap.set(layer,{x:frame.left,y:frame.top,width:frame.width,height:frame.height,
        scale:frame.scale,opacity:(shuttingDown || (reduced && p>0)) ? 1 : frame.opacity});
      if(live.current!==(p>0)){
        live.current=p>0;
        callbacks.current.onLive(live.current);
      }
    };
    // Dynamic viewport units can settle after the resize event on rotation.
    const refresh=()=>{
      if(!screen.current||innerWidth!==viewport.width||innerHeight!==viewport.height)return;
      distance=travel();
      if(progress.current===1&&!shuttingDown)window.scrollTo(0,distance);
      rect=measure();
      paint(progress.current);
    };
    const sizeObserver=new ResizeObserver(refresh);
    sizeObserver.observe(container.current);
    sizeObserver.observe(screen.current);
    refresh();
    let last=progress.current;
    let previous=performance.now();
    const tick=()=>{
      // Ignore resize frames until React has measured the new device screen.
      if(innerWidth!==viewport.width||innerHeight!==viewport.height)return;
      if(!shuttingDown&&!locked){
        if(distance!==travel())refresh();
        const target=scrollY>=distance-1 ? 1 : Math.max(0,scrollY/distance);
        const now=performance.now();
        const delta=Math.min(64,now-previous);previous=now;
        progress.current+=(target-progress.current)*(reduced?1:1-Math.exp(-delta/70));
        if(Math.abs(target-progress.current)<.0005)progress.current=target;
      }
      if(last===progress.current)return;
      last=progress.current;
      paint(last);
    };
    const interrupt=()=>drive.current?.kill();
    window.addEventListener('wheel',interrupt,{passive:true});
    window.addEventListener('pointerdown',interrupt,{passive:true});
    gsap.ticker.add(tick);
    return()=>{
      sizeObserver.disconnect();
      gsap.ticker.remove(tick);
      window.removeEventListener('wheel',interrupt);
      window.removeEventListener('pointerdown',interrupt);
    };
  },[camera,screen,preview,container,locked,reduced,shuttingDown,viewport.width,viewport.height,travel]);

  useLayoutEffect(()=>{
    if(!locked&&!shuttingDown)return;
    drive.current?.kill();
    const freeze=(event:Event)=>event.preventDefault();
    const keys=(event:KeyboardEvent)=>{
      if(['PageDown','PageUp','Home','End','ArrowUp','ArrowDown',' '].includes(event.key)
        && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement))event.preventDefault();
    };
    window.addEventListener('wheel',freeze,{passive:false});
    window.addEventListener('touchmove',freeze,{passive:false});
    window.addEventListener('keydown',keys);
    const timeline=gsap.timeline();
    if(shuttingDown){
      // Hold the current monitor position for the shutdown message, then reverse the camera.
      const message=preview.current!.querySelector('.shutdown-message');
      timeline.to(message,{opacity:0,duration:reduced ? 0.1:.35,delay:reduced ? 0.45:1.15})
        .to(progress,{current:0,duration:reduced ? 0.01:1.55,ease:'power2.inOut',
          onUpdate:()=>window.scrollTo(0,progress.current*travel())})
        .to(preview.current,{opacity:0,duration:reduced ? 0.1:.5,delay:.2})
        .call(()=>{window.scrollTo(0,0);callbacks.current.onReset();});
    }
    return()=>{
      timeline.kill();
      window.removeEventListener('wheel',freeze);
      window.removeEventListener('touchmove',freeze);
      window.removeEventListener('keydown',keys);
    };
  },[locked,shuttingDown,preview,reduced,travel]);
  useLayoutEffect(()=>()=>{drive.current?.kill();window.scrollTo(0,0);},[]);
  return goToScreen;
}
