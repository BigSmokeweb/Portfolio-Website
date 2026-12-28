import {DeskArtwork} from './DeskArtwork';
export default function Wallpaper({variant='violet',desktop=false}:{variant?:string;desktop?:boolean}) {
  return <div className={`wallpaper wallpaper-${variant}`} aria-hidden="true">{desktop&&<DeskArtwork/>}<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="ribbon" x1="0" x2="1" y1="1" y2="0"><stop stopColor="#06040e"/><stop offset=".45" stopColor="var(--ribbon-mid)"/><stop offset=".75" stopColor="#100a21"/><stop offset="1" stopColor="var(--ribbon-bright)"/></linearGradient>
    <linearGradient id="ribbon2" x1="0" x2=".8" y1="1" y2="0"><stop stopColor="#050509"/><stop offset=".4" stopColor="var(--ribbon-mid)"/><stop offset="1" stopColor="#050509"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="1" x2="1" y2="0"><stop stopColor="var(--ribbon-bright)" stopOpacity="0"/><stop offset=".4" stopColor="var(--ribbon-bright)"/><stop offset=".65" stopColor="#eee0ff"/><stop offset="1" stopColor="var(--ribbon-bright)"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="15"/></filter>
  </defs>
  <path d="M-220 1020C160 670 360 700 590 780S980 960 1260 600 1550 200 1780 100L1800 1200H-200Z" fill="url(#ribbon)"/>
  <path d="M-220 1020C160 670 360 700 590 780S980 960 1260 600 1550 200 1780 100" fill="none" stroke="var(--ribbon-bright)" strokeWidth="13" opacity=".8" filter="url(#glow)"/>
  <path d="M-220 1020C160 670 360 700 590 780S980 960 1260 600 1550 200 1780 100" fill="none" stroke="url(#edge)" strokeWidth="2"/>
  <path d="M-200 1100C60 750 280 730 540 860S940 990 1140 710 1360 290 1690 370L1800 1200Z" fill="url(#ribbon2)"/>
  <path d="M-200 1100C60 750 280 730 540 860S940 990 1140 710 1360 290 1690 370" fill="none" stroke="url(#edge)" strokeWidth="1" opacity=".35"/>
  </svg><div className="wallpaper-shade"/></div>;
}
