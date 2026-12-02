import { useState } from 'react';
import { useStore } from '../lib/store';
import { VoicePicker } from './Settings';

export function Onboarding() {
  const { update } = useStore();
  const [name, setName] = useState('');
  const start = () => name.trim() && update((d) => void (d.name = name.trim()));

  return (
    <div className="onboarding">
      <div className="onb-card">
        <div className="brand big">
          <span className="brand-badge">En</span>
          <span className="brand-name">Calma</span>
        </div>
        <h1>Inglés desde cero, con calma</h1>
        <p className="muted">
          Un curso de 16 semanas para construir una buena base y mantener conversaciones sencillas. Sin prisas ni promesas mágicas: avanzas entendiendo lo que
          aprendes.
        </p>
        <ul className="onb-list">
          <li>
            <strong>30 minutos al día, 5 días por semana.</strong> Repaso, explicación, escucha y habla, y aplicación.
          </li>
          <li>
            <strong>Explicaciones en español</strong>, una idea cada vez y unas 5 palabras nuevas por sesión, siempre dentro de frases.
          </li>
          <li>
            <strong>Escuchas, hablas, lees y escribes</strong> desde el primer día. Te grabas y comparas tu voz con el modelo.
          </li>
          <li>
            <strong>Nada de prisas:</strong> si algo cuesta, se repite con ejemplos distintos antes de avanzar.
          </li>
          <li>
            <strong>100 % local.</strong> Funciona sin internet y tus datos no salen de tu ordenador.
          </li>
        </ul>
        <VoicePicker />
        <div className="field">
          <label htmlFor="name">¿Cómo te llamas?</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start()} placeholder="Tu nombre" autoFocus />
        </div>
        <button className="btn primary block big" disabled={!name.trim()} onClick={start}>
          Empezar el curso
        </button>
      </div>
    </div>
  );
}
