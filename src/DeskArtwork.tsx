import { useId } from 'react';

// Layered, folded ribbons for the desktop only. The physical scene uses its own artwork.
export function DeskArtwork() {
  const id = useId().replace(/:/g, '');
  const fill = (name: string) => 'url(#' + id + name + ')';
  return (
    <svg
      className="silk-art"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id + 'haze'} cx=".68" cy=".49" r=".73">
          <stop stopColor="#493979" />
          <stop offset=".54" stopColor="#1c153a" />
          <stop offset="1" stopColor="#09091a" />
        </radialGradient>
        <linearGradient id={id + 'fold'} x1=".18" x2=".8" y1=".82" y2="0">
          <stop stopColor="#0e0c24" />
          <stop offset=".34" stopColor="#312070" />
          <stop offset=".52" stopColor="#9761ee" />
          <stop offset=".67" stopColor="#442398" />
          <stop offset=".92" stopColor="#190f46" />
          <stop offset="1" stopColor="#7146bc" />
        </linearGradient>
        <linearGradient id={id + 'rim'} x1="0" x2="1" y1=".7" y2=".2">
          <stop stopColor="#9d8fff" />
          <stop offset=".24" stopColor="#46229b" />
          <stop offset=".54" stopColor="#d0abff" />
          <stop offset=".76" stopColor="#8847f2" />
          <stop offset="1" stopColor="#6643d2" />
        </linearGradient>
        <linearGradient id={id + 'front'} x1=".32" x2=".66" y1="0" y2=".9">
          <stop stopColor="#bb91ff" />
          <stop offset=".2" stopColor="#5f3abc" />
          <stop offset=".47" stopColor="#251954" />
          <stop offset=".74" stopColor="#14112b" />
          <stop offset="1" stopColor="#090a1e" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill={fill('haze')} />
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + i * 24 + ' ' + i * 22 + ')'}
          d="M-220 950 C235 627 564 955 766 540 S990 64 1184 108 C1430 165 1134 549 1720 307 L1800 1400H-220Z"
          fill={fill('fold')}
          stroke={fill('rim')}
          strokeWidth={i === 0 ? 2 : 1.3}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          transform={'translate(0 ' + i * 24 + ')'}
          d="M-100 795 C259 577 445 649 681 724 C1020 831 1048 436 1437 399 Q1611 383 1780 498 V1250H-100Z"
          fill={fill('front')}
          stroke={fill('rim')}
          strokeWidth="1.4"
        />
      ))}
    </svg>
  );
}

export function DeskGlyph({ name }: { name: string }) {
  const id = useId().replace(/:/g, '');
  const colors: Record<string, string[]> = {
    browser: ['#64eed5', '#1465da'],
    notes: ['#a2ebff', '#248bd6'],
    terminal: ['#3c4557', '#12141d'],
    calculator: ['#8793b7', '#323854'],
    settings: ['#c6d3e5', '#65708c'],
  };
  const pair = colors[name];
  if (!pair) return null;
  const paint = 'url(#' + id + ')';
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="desk-glyph">
      <defs>
        <linearGradient id={id} x1=".3" x2=".7" y1="0" y2="1">
          <stop stopColor={pair[0]} />
          <stop offset="1" stopColor={pair[1]} />
        </linearGradient>
      </defs>
      {name === 'browser' ? (
        <>
          <circle cx="24" cy="24" r="21" fill={paint} />
          <path
            d="M4 28C5 8 31 4 39 21C31 13 15 17 15 28C15 38 28 41 40 32C27 53 5 43 4 28"
            fill="#1955bc"
          />
          <path d="M5 24Q17 10 33 21Q24 18 19 25Q32 37 45 22C44 38 18 43 5 24" fill="#6cf5df" />
          <path d="M20 27L35 14L27 31L13 35Z" fill="white" />
        </>
      ) : name === 'notes' ? (
        <>
          <rect x="7" y="5" width="34" height="40" rx="4" fill={paint} />
          <path fill="#e9f7ff" d="M10 12H38V36L32 41H10Z" />
          <path stroke="#7ab1cf" strokeWidth="2" d="M14 19H34M14 25H34M14 31H30" />
          <path
            stroke="#475775"
            strokeLinecap="round"
            strokeWidth="3"
            d="M14 4V9M21 4V9M28 4V9M35 4V9"
          />
        </>
      ) : name === 'terminal' ? (
        <>
          <rect x="2" y="6" width="44" height="36" rx="5" fill={paint} stroke="#838ca0" />
          <path stroke="#a8bcdb" d="M3 13H45" />
          <path stroke="#ecf6ff" strokeWidth="3" fill="none" d="M10 19L17 26L10 33M21 33H34" />
        </>
      ) : name === 'calculator' ? (
        <>
          <rect x="8" y="3" width="32" height="42" rx="5" fill={paint} />
          <rect x="12" y="8" width="24" height="9" rx="2" fill="#cfeeff" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x={12 + (i % 3) * 9}
              y={21 + Math.floor(i / 3) * 7}
              width="6"
              height="5"
              rx="1"
              fill={i % 3 === 2 ? '#5ed3ff' : '#eceffe'}
            />
          ))}
        </>
      ) : (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x="19"
              y="2"
              width="10"
              height="12"
              rx="2"
              fill="#a6b2c9"
              transform={'rotate(' + i * 45 + ' 24 24)'}
            />
          ))}
          <circle cx="24" cy="24" r="17" fill={paint} />
          <circle cx="24" cy="24" r="10" fill="#293448" />
          <circle cx="24" cy="24" r="7" fill="#54bfff" />
        </>
      )}
    </svg>
  );
}
