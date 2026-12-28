import {useWide} from './DesktopIcons';
import {createContext} from 'react';
export const EnterScreen=createContext(()=>{});
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BatteryFull, Power, Wifi } from 'lucide-react';
import gsap from 'gsap';
import { profile } from './content';
import { useOS } from './store';
import Wallpaper from './Wallpaper';
import { OSMark } from './Icon';
import MonitorTitle from './MonitorTitle';
import { useScreenScroll } from './useScreenScroll';
import './entrance-scroll.css';

type Phase = 'off' | 'boot' | 'zoom';
export default function Entrance({onEnter,onReset,onShutdown,children,locked=false,shuttingDown}:{shuttingDown:boolean;onShutdown:()=>void;onEnter:()=>void;onReset:()=>void;children:React.ReactNode;locked?:boolean}) {
  const [phase,setPhase] = useState<Phase>('off');
  const [password,setPassword] = useState('');
  const [size,setSize] = useState({width:window.innerWidth,height:window.innerHeight});
  const device = !useWide() ? 'phone' : size.width < 1200 ? 'laptop' : 'desktop';
  const [live,setLive]=useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const reduced = useOS(s=>s.reducedMotion);
  const sound = useOS(s=>s.sound);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const goToScreen=useScreenScroll({camera,screen,preview,container,locked,reduced,viewport:size,shuttingDown,onReset,onLive:setLive});
  useEffect(()=>{
    if(live || shuttingDown){
      timeline.current?.kill();
      setPhase('off');
    }
  },[live,shuttingDown]);
  useEffect(()=> {phaseRef.current=phase;},[phase]);
  useEffect(()=> {const onResize=()=>setSize({width:innerWidth,height:innerHeight}); window.addEventListener('resize',onResize);return ()=>window.removeEventListener('resize',onResize);},[]);
  useEffect(()=>()=>{timeline.current?.kill();},[]);
  const powerOn = () => {
    if(live){onShutdown();return;}
    if (phaseRef.current !== 'off') return;
    phaseRef.current='boot'; setPhase('boot');
    if(sound) {
      try {
        const ctx=new AudioContext(); const osc=ctx.createOscillator(); const gain=ctx.createGain();
        osc.type='sine'; osc.frequency.setValueAtTime(220,ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(440,ctx.currentTime+.3);
        gain.gain.setValueAtTime(.025,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.7);
        osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.7);osc.onended=()=>void ctx.close();
      } catch { /* Audio is optional. */ }
    }
    const tl=gsap.timeline(); timeline.current=tl;
    tl.to({}, {duration:reduced ? .3 : 1.9});
    tl.call(()=>setPhase('zoom'));
    tl.call(goToScreen);
  };
  const enterScreen=()=>{
    timeline.current?.kill();
    if(phaseRef.current==='boot')setPhase('zoom');
    goToScreen();
  };
  const display=<>
    {phase==='boot' ? <Boot/> : <MonitorTitle/>}
    {!locked && !live && !shuttingDown && <button className="screen-entry" aria-label="Enter desktop" onClick={enterScreen}/>}
  </>;
  // Fit the entire approved image inside the viewport; filling it would crop the desk's sides.
  const width=Math.min(size.width,size.height*(1746/901));
  const height=width*901/1746;
  const time=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});
  return <div ref={container} className={`entrance-scroll ${shuttingDown?'is-shutting-down':''}`}><div className={`entrance device-${device} phase-${phase}`}>
    <div className="scene-camera" ref={camera} inert={locked||shuttingDown}>
      {device==='desktop' ? <div className="scene-world" style={{width,height,left:(size.width-width)/2,top:(size.height-height)/2}}>
        <img className="desk-image" src="/assets/desk-scene.png" alt="A black monitor on a dark desk, with soft blue backlighting, headphones, keyboard, mug and a dim Earth globe" draggable={false}/>
        <div className="physical-screen desktop-screen" ref={screen}>{display}</div>
        <button className="monitor-power" onClick={powerOn} aria-label={live?"Shut down":"Power on computer"} disabled={phase!=='off'}><Power size={12*width/1746}/></button>
      </div> : device==='laptop' ? <div className="device-room"><div className="room-halo"/><div className="laptop-object"><div className="laptop-display"><div className="laptop-camera"/><div className="physical-screen laptop-screen" ref={screen}>{display}</div><span className="laptop-brand">PORTFOLIO</span></div><div className="laptop-base"><div className="laptop-keys">{Array.from({length:60},(_,i)=><i key={i}/>)}</div><button className="laptop-power" onClick={powerOn} aria-label={live?"Shut down":"Power on laptop"} disabled={phase!=='off'}><Power size={14}/></button><div className="trackpad"/></div><div className="laptop-lip"/></div></div> : <div className="device-room"><div className="room-halo"/><div className="phone-object"><div className="phone-island"/><div className="physical-screen phone-screen" ref={screen}>{display}</div><button className="phone-power" onClick={powerOn} aria-label={live?"Shut down":"Power on phone"} disabled={phase!=='off'}/><div className="phone-volume"/><div className="phone-home-line"/></div></div>}
    </div>
    <div className="desktop-preview" ref={preview} inert={!live||locked||shuttingDown}
      onClick={event=>{
        if((event.target as HTMLElement).matches('.desktop,.mobile-clock,.desktop-shortcuts'))goToScreen();
      }}>
      <EnterScreen.Provider value={enterScreen}>{children}</EnterScreen.Provider>
      {shuttingDown && <div className="shutdown-message"><span/>Shutting down</div>}
    </div>
    {phase==='boot' && <div className="boot-caption">STARTING YOUR SPACE<span>Just a moment.</span></div>}
    {locked && <section className="login-screen" aria-label="Portfolio login"><Wallpaper variant={useOS.getState().wallpaper}/><div className="login-tint"/><div className="lock-clock"><span>{time}</span><p>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p></div><form className="login-card" onSubmit={e=>{e.preventDefault();onEnter();}}><div className="avatar"><OSMark size={38}/></div><h1>{profile.name}</h1><p>Your next discovery is one click away.</p><label className="password-box"><span className="sr-only">Demo password (any value)</span><input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Demo password (optional)" type="password" autoComplete="off"/><button type="submit" aria-label="Sign in"><ArrowRight size={19}/></button></label><button type="submit" className="guest-button">Enter as guest <ArrowRight size={14}/></button><span className="login-hint">No password needed. Just curiosity.</span></form><div className="login-bottom"><button onClick={onShutdown} aria-label="Return to powered-off scene"><Power size={18}/></button><span><Wifi size={17}/><BatteryFull size={20}/></span></div></section>}
  </div></div>;
}
function Boot(){return <div className="boot-screen"><OSMark size={38}/><span>PORTFOLIO OS</span><div className="boot-loader"><i/><i/><i/></div><small>A space worth exploring.</small></div>;}
