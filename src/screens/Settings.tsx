import { useEffect, useState } from 'react';
import { IX } from '../components/Icons';
import { Modal } from '../components/Modal';
import { englishVoices, onVoicesChanged, speak } from '../lib/speech';
import { freshState, useStore } from '../lib/store';

export function VoicePicker() {
  const { state, update } = useStore();
  const [voices, setVoices] = useState(englishVoices());
  useEffect(() => onVoicesChanged(() => setVoices(englishVoices())), []);

  if (!voices.length) {
    return (
      <div className="tip warn">
        <span className="label">No hay voces en inglés instaladas</span>
        Para escuchar los audios, instala una voz inglesa en Windows: Configuración → Hora e idioma → Voz → «Agregar voces» → English (United States). Es gratis y
        funciona sin internet. Mientras tanto, guíate por la pronunciación aproximada.
      </div>
    );
  }
  return (
    <div className="field">
      <label htmlFor="voice">Voz en inglés</label>
      <div className="row gap">
        <select id="voice" value={state.settings.voiceURI ?? ''} onChange={(e) => update((d) => void (d.settings.voiceURI = e.target.value || undefined))}>
          <option value="">Automática</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
        <button className="btn" onClick={() => speak("Hello! Nice to meet you. I'm your English voice.")}>
          Probar
        </button>
      </div>
    </div>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const { state, update } = useStore();
  const [path, setPath] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    window.calma?.dataPath().then(setPath);
  }, []);

  return (
    <Modal label="Ajustes" onClose={onClose}>
        <div className="row between">
          <h2>Ajustes</h2>
          <button className="icon-btn ghost" onClick={onClose} aria-label="Cerrar ajustes">
            <IX />
          </button>
        </div>
        <div className="field">
          <label htmlFor="set-name">Tu nombre</label>
          <input id="set-name" value={state.name} onChange={(e) => e.target.value.trim() && update((d) => void (d.name = e.target.value))} />
        </div>
        <VoicePicker />
        <div className="field">
          <label htmlFor="set-rate">Velocidad de la voz: {state.settings.rate.toFixed(2)}×</label>
          <input
            id="set-rate"
            type="range"
            min={0.6}
            max={1.2}
            step={0.05}
            value={state.settings.rate}
            onChange={(e) => update((d) => void (d.settings.rate = Number(e.target.value)))}
          />
        </div>
        <div className="field">
          <label htmlFor="set-minutes">Minutos al día</label>
          <input
            id="set-minutes"
            type="number"
            min={10}
            max={120}
            value={state.settings.dailyMinutes}
            onChange={(e) => update((d) => void (d.settings.dailyMinutes = Math.max(5, Number(e.target.value) || 30)))}
          />
        </div>
        <label className="check">
          <input type="checkbox" checked={state.settings.showPron} onChange={(e) => update((d) => void (d.settings.showPron = e.target.checked))} />
          Mostrar pronunciación aproximada en español (orientativa)
        </label>
        <div className="field">
          <h3 className="field-title">Tus datos</h3>
          <p className="muted small">Todo se guarda solo en este ordenador{path ? `: ${path}` : ''}. No se envía nada a internet.</p>
          {!confirmReset ? (
            <button className="btn danger small" onClick={() => setConfirmReset(true)}>
              Borrar todo el progreso…
            </button>
          ) : (
            <div className="row gap">
              <span className="small red-text">Se borrarán sesiones, errores y estadísticas. No se puede deshacer.</span>
              <button className="btn small" onClick={() => setConfirmReset(false)}>
                Cancelar
              </button>
              <button
                className="btn danger small"
                onClick={() =>
                  update((d) => {
                    const f = freshState();
                    Object.assign(d, { ...f, name: d.name, settings: d.settings });
                  })
                }
              >
                Sí, borrar
              </button>
            </div>
          )}
        </div>
    </Modal>
  );
}
