import { useEffect } from 'react';
import { Bell, X, Sun, Volume2, VolumeX } from 'lucide-react';
import { useOS } from './store';

export function useFeedback(host: React.RefObject<HTMLElement | null>, wide: boolean) {
  useEffect(() => {
    const root = host.current;
    if (!wide || !root) return;
    let audio: AudioContext | undefined;
    let frame = 0;
    function cue(kind: 'open' | 'notice' | 'close') {
      try {
        const volume = useOS.getState().volume / 100;
        if (!volume) return;
        audio ??= new AudioContext();
        if (audio.state === 'suspended') void audio.resume().catch(() => {});
        const t = audio.currentTime,
          source = audio.createOscillator(),
          gain = audio.createGain();
        const [start, end, length] =
          kind === 'notice' ? [790, 940, 0.18] : kind === 'open' ? [430, 600, 0.09] : [470, 315, 0.08];
        source.frequency.setValueAtTime(start, t);
        source.frequency.exponentialRampToValueAtTime(end, t + length);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.028 * volume, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
        source.connect(gain);
        gain.connect(audio.destination);
        source.start(t);
        source.stop(t + length);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
        };
      } catch {
        /* Audio can be unavailable or blocked by the browser. */
      }
    }
    let sample = 0;
    const stop = useOS.subscribe((now, last) => {
      if (root.closest('[inert]')) return;
      const opened = now.windows.length > last.windows.length;
      if (opened) {
        root.classList.add('app-loading');
        cancelAnimationFrame(frame);
        const id = now.active;
        const ready = () => {
          const target = root.querySelector('.app-window.app-' + id + ', .phone-app.app-' + id);
          if (!target && useOS.getState().windows.some((w) => w.id === id)) {
            frame = requestAnimationFrame(ready);
            return;
          }
          const animations = target?.getAnimations() ?? [];
          const mark = frame;
          Promise.allSettled(animations.map((a) => a.finished)).then(() => {
            if (mark === frame) root.classList.remove('app-loading');
          });
        };
        frame = requestAnimationFrame(ready);
      }
      if (!now.sound) {
        clearTimeout(sample);
        return;
      }
      if (now.volume !== last.volume) {
        clearTimeout(sample);
        sample = window.setTimeout(() => {
          if (useOS.getState().sound) cue('open');
        }, 150);
      }
      if (now.toast && now.toast !== last.toast) cue('notice');
      else if (opened || !last.sound) cue('open');
      else if (now.windows.length < last.windows.length) cue('close');
    });
    return () => {
      stop();
      clearTimeout(sample);
      cancelAnimationFrame(frame);
      root.classList.remove('app-loading');
      void audio?.close().catch(() => {});
    };
  }, [host, wide]);
}

export function NotificationCentre() {
  const notices = useOS((s) => s.notices);
  const dismiss = useOS((s) => s.dismiss);
  return (
    <section className="notification-centre os-panel" aria-label="Notification centre">
      <header>
        <strong>Notifications</strong>
        <button disabled={!notices.length} onClick={() => dismiss()}>
          Clear all
        </button>
      </header>
      {!notices.length && (
        <div className="no-notices">
          <Bell size={24} />
          No notifications
        </div>
      )}
      {notices.map((n) => (
        <article key={n.id}>
          <header>
            <strong>{n.title}</strong>
            <button aria-label={'Remove ' + n.title} onClick={() => dismiss(n.id)}>
              <X size={15} />
            </button>
          </header>
          <p>{n.message}</p>
          <small>
            {new Date(n.id).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
          </small>
        </article>
      ))}
    </section>
  );
}

export function Levels() {
  const { brightness, volume, setBrightness, setVolume, sound, setSound } = useOS();
  return (
    <div className="levels">
      <label>
        <Sun size={19} />
        <input
          type="range"
          aria-label="Desktop brightness"
          min={20}
          max={100}
          value={brightness}
          onChange={(e) => setBrightness(e.target.valueAsNumber)}
        />
        <output>{brightness}%</output>
      </label>
      <div>
        <button aria-label={sound ? 'Mute' : 'Unmute'} onClick={() => setSound(!sound)}>
          {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <input
          type="range"
          aria-label="System volume"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(e.target.valueAsNumber)}
        />
        <output>{sound ? volume + '%' : 'Muted'}</output>
      </div>
    </div>
  );
}
