import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, BatteryFull, Power, Wifi } from 'lucide-react';
import gsap from 'gsap';
import { profile } from './content';
import { useOS } from './store';
import Wallpaper from './Wallpaper';
import { OSMark } from './Icon';
import MonitorTitle from './MonitorTitle';

type Device = 'desktop' | 'laptop' | 'phone';
type Phase = 'off' | 'boot' | 'zoom' | 'login';
const autoDevice = (): Device => window.innerWidth < 760 ? 'phone' : window.innerWidth < 1200 ? 'laptop' : 'desktop';
export default function Entrance({onEnter,locked=false}:{onEnter:()=>void;locked?:boolean}) {
  const [device] = useState<Device>(autoDevice);
  const [phase,setPhase] = useState<Phase>(locked?'login':'off');
  const [password,setPassword] = useState('');
  const [size,setSize] = useState({width:window.innerWidth,height:window.innerHeight});
  const camera = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  const reduced = useOS(s=>s.reducedMotion);
  const sound = useOS(s=>s.sound);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  useEffect(()=> {phaseRef.current=phase;},[phase]);
  useEffect(()=> {const onResize=()=>setSize({width:innerWidth,height:innerHeight}); window.addEventListener('resize',onResize);return ()=>window.removeEventListener('resize',onResize);},[]);
  useEffect(()=>()=>{timeline.current?.kill();},[]);
  useLayoutEffect(()=> {
    if (phase === 'login' && camera.current && screen.current) {
      const bounds=screen.current.getBoundingClientRect();
      const current=Number(gsap.getProperty(camera.current,'scale'))||1;
      const k=Math.max(size.width/bounds.width,size.height/bounds.height);
      gsap.set(camera.current,{scale:current*k,x:Number(gsap.getProperty(camera.current,'x'))*k + (size.width-bounds.width*k)/2-bounds.left*k,y:Number(gsap.getProperty(camera.current,'y'))*k + (size.height-bounds.height*k)/2-bounds.top*k});
    }
  },[size,phase]);
  const powerOn = () => {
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
    tl.call(()=> {
      if(!screen.current || !camera.current)return;
      const r=screen.current.getBoundingClientRect();
      const scale=Math.max(innerWidth/r.width,innerHeight/r.height);
      gsap.to(camera.current,{scale,x:(innerWidth-r.width*scale)/2-r.left*scale,y:(innerHeight-r.height*scale)/2-r.top*scale,duration:reduced ? .01 : 1.65,ease:'power3.inOut',onComplete:()=>setPhase('login')});
    });
  };
  // Fit the entire approved image inside the viewport; filling it would crop the desk's sides.
  const width=Math.min(size.width,size.height*(1746/901));
  const height=width*901/1746;
  const time=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});
  return <main className={`entrance device-${device} phase-${phase}`}>
    <div className="scene-camera" ref={camera}>
      {device==='desktop' ? <div className="scene-world" style={{width,height,left:(size.width-width)/2,top:(size.height-height)/2}}>
        <img className="desk-image" src="/assets/desk-scene.png" alt="A black monitor on a dark desk, with soft blue backlighting, headphones, keyboard, mug and a dim Earth globe" draggable={false}/>
        <div className="physical-screen desktop-screen" ref={screen}>{phase==='off' ? <MonitorTitle onEnter={powerOn}/> : <Boot/>}</div>
        <button className="monitor-power" onClick={powerOn} aria-label="Power on computer" disabled={phase!=='off'}><Power size={12*width/1746}/></button>
      </div> : device==='laptop' ? <div className="device-room"><div className="room-halo"/><div className="laptop-object"><div className="laptop-display"><div className="laptop-camera"/><div className="physical-screen laptop-screen" ref={screen}>{phase==='off' ? <MonitorTitle onEnter={powerOn}/> : <Boot/>}</div><span className="laptop-brand">PORTFOLIO</span></div><div className="laptop-base"><div className="laptop-keys">{Array.from({length:60},(_,i)=><i key={i}/>)}</div><button className="laptop-power" onClick={powerOn} aria-label="Power on laptop" disabled={phase!=='off'}><Power size={14}/></button><div className="trackpad"/></div><div className="laptop-lip"/></div></div> : <div className="device-room"><div className="room-halo"/><div className="phone-object"><div className="phone-island"/><div className="physical-screen phone-screen" ref={screen}>{phase==='off' ? <MonitorTitle onEnter={powerOn}/> : <Boot/>}</div><button className="phone-power" onClick={powerOn} aria-label="Power on phone" disabled={phase!=='off'}/><div className="phone-volume"/><div className="phone-home-line"/></div></div>}
    </div>
    {phase==='boot' && <div className="boot-caption">STARTING YOUR SPACE<span>Just a moment.</span></div>}
    {phase==='login' && <section className="login-screen" aria-label="Portfolio login"><Wallpaper variant={useOS.getState().wallpaper}/><div className="login-tint"/><div className="lock-clock"><span>{time}</span><p>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p></div><form className="login-card" onSubmit={e=>{e.preventDefault();onEnter();}}><div className="avatar"><OSMark size={38}/></div><h1>{profile.name}</h1><p>Your next discovery is one click away.</p><label className="password-box"><span className="sr-only">Demo password (any value)</span><input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Demo password (optional)" type="password" autoComplete="off"/><button type="submit" aria-label="Sign in"><ArrowRight size={19}/></button></label><button type="submit" className="guest-button">Enter as guest <ArrowRight size={14}/></button><span className="login-hint">No password needed. Just curiosity.</span></form><div className="login-bottom"><button onClick={()=>{timeline.current?.kill();gsap.set(camera.current,{clearProps:'transform'});setPhase('off');phaseRef.current='off';}} aria-label="Return to powered-off scene"><Power size={18}/></button><span><Wifi size={17}/><BatteryFull size={20}/></span></div></section>}
  </main>;
}
function Boot(){return <div className="boot-screen"><OSMark size={38}/><span>PORTFOLIO OS</span><div className="boot-loader"><i/><i/><i/></div><small>A space worth exploring.</small></div>;}
