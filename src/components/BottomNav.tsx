import type { Go, Route } from '../App';
import { useStore, pendingMistakes } from '../lib/store';
import { IBook, IChart, IHome, IPen, IRedo, ITimer, ITrophy } from './Icons';

const NAV = [
  { name: 'home', label: 'Inicio', icon: IHome },
  { name: 'temario', label: 'Temario', icon: IBook },
  { name: 'writing', label: 'Escribir', icon: IPen },
  { name: 'game', label: 'Contrarreloj', icon: ITimer },
  { name: 'achievements', label: 'Logros', icon: ITrophy },
  { name: 'errors', label: 'Mis errores', icon: IRedo },
  { name: 'progress', label: 'Progreso', icon: IChart },
] as const;

/** Menú principal como fila de botones en la parte de abajo de la ventana. */
export function BottomNav({ route, go, openSettings }: { route: Route; go: Go; openSettings: () => void }) {
  const { state } = useStore();
  const pending = pendingMistakes(state).length;
  const active = route.name === 'intro' ? 'temario' : route.name;

  return (
    <nav className="bottom-nav" aria-label="Secciones">
      {NAV.map(({ name, label, icon: Icon }) => (
        <button
          key={name}
          className={'nav-item' + (active === name ? ' active' : '')}
          aria-current={active === name ? 'page' : undefined}
          onClick={() => go({ name } as Route)}
        >
          <span className="nav-icon">
            <Icon />
            {name === 'errors' && pending > 0 && (
              <span className="badge-count" aria-label={`${pending} pendientes`}>
                {pending}
              </span>
            )}
          </span>
          <span className="nav-label">{label}</span>
        </button>
      ))}
      <button className="nav-item" onClick={openSettings} aria-label={`Ajustes y voz (${state.name})`}>
        <span className="nav-icon">
          <span className="avatar sm">{state.name.trim()[0]?.toUpperCase()}</span>
        </span>
        <span className="nav-label">Ajustes</span>
      </button>
    </nav>
  );
}
