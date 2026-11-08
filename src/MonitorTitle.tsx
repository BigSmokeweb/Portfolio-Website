import { ArrowDown } from 'lucide-react';
import { profile } from './content';
import './monitor-title.css';

export default function MonitorTitle({onEnter}:{onEnter:()=>void}) {
  return <div className="monitor-title-screen">
    <div className="monitor-starfield" aria-hidden="true"/>
    <div className="monitor-title-lockup">
      <h1 className="monitor-dot-title">{profile.monitorTitle}</h1>
      <p className="monitor-name">{profile.monitorSubtitle}</p>
    </div>
    <button className="monitor-enter" onClick={onEnter} aria-label={`Enter ${profile.monitorSubtitle}`}>
      <ArrowDown aria-hidden="true"/>
    </button>
  </div>;
}
