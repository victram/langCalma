import { useEffect, useRef, useState } from 'react';
import { micErrorMessage, Recorder, type Recording } from '../lib/recorder';
import { speak } from '../lib/speech';
import { IMic, IPlay, IStop, ITurtle } from './Icons';

/** Botón de altavoz: reproduce el texto en inglés con la voz local. */
export function Speaker({ text, size = 'md', slow = true, autoPlay = false }: { text: string; size?: 'sm' | 'md' | 'lg'; slow?: boolean; autoPlay?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const play = async (s = false) => {
    setPlaying(true);
    await speak(text, { slow: s });
    setPlaying(false);
  };
  useEffect(() => {
    if (autoPlay) {
      const t = setTimeout(() => play(false), 250);
      return () => clearTimeout(t);
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- play solo depende de text, que ya está
  }, [text, autoPlay]);
  return (
    <span className="speaker">
      <button type="button" className={`icon-btn ${size}${playing ? ' playing' : ''}`} onClick={() => play(false)} title="Escuchar" aria-label="Escuchar">
        <IPlay size={size === 'lg' ? 24 : size === 'sm' ? 15 : 18} />
      </button>
      {slow && (
        <button type="button" className={`icon-btn ${size} ghost`} onClick={() => play(true)} title="Escuchar despacio" aria-label="Escuchar despacio">
          <ITurtle size={size === 'lg' ? 22 : size === 'sm' ? 14 : 17} />
        </button>
      )}
    </span>
  );
}

/** Grabadora: grábate, escúchate y compara con el modelo. */
export function RecorderBox({ onRecorded }: { onRecorded?: () => void }) {
  const rec = useRef(new Recorder());
  const [state, setState] = useState<'idle' | 'recording'>('idle');
  const [take, setTake] = useState<Recording | null>(null);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (take) URL.revokeObjectURL(take.url);
  }, [take]);

  const toggle = async () => {
    setError('');
    try {
      if (state === 'idle') {
        await rec.current.start();
        setState('recording');
      } else {
        const r = await rec.current.stop();
        setState('idle');
        setTake(r);
        onRecorded?.();
        new Audio(r.url).play();
      }
    } catch (e) {
      setState('idle');
      setError(micErrorMessage(e));
    }
  };

  return (
    <div className="recorder">
      <button type="button" className={'rec-btn' + (state === 'recording' ? ' on' : '')} onClick={toggle}>
        {state === 'recording' ? <IStop size={20} /> : <IMic size={20} />}
        {state === 'recording' ? 'Parar y escucharme' : take ? 'Grabar otra vez' : 'Grabarme'}
      </button>
      {take && state === 'idle' && (
        <button type="button" className="btn ghost" onClick={() => new Audio(take.url).play()}>
          <IPlay size={16} /> Mi grabación ({take.seconds.toFixed(1)} s)
        </button>
      )}
      {error && <p className="rec-error">{error}</p>}
    </div>
  );
}
