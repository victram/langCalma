import type { Go, Route } from '../App';
import { Bar } from './Bar';
import { useStore, pendingMistakes, today } from '../lib/store';
import { currentWeekActivity } from '../lib/progress';
import { IBook, IChart, IGear, IHome, IPen, IRedo, ICalendar, ITimer, ITrophy } from './Icons';

const NAV = [
  { name: 'home', label: 'Inicio', icon: IHome },
  { name: 'temario', label: 'Temario', icon: IBook },
  { name: 'writing', label: 'Escribir', icon: IPen },
  { name: 'game', label: 'Contrarreloj', icon: ITimer },
  { name: 'achievements', label: 'Logros', icon: ITrophy },
  { name: 'errors', label: 'Mis errores', icon: IRedo },
  { name: 'progress', label: 'Progreso', icon: IChart },
] as const;

export function Sidebar({ route, go, openSettings }: { route: Route; go: Go; openSettings: () => void }) {
  const { state } = useStore();
  const pending = pendingMistakes(state).length;
  const week = currentWeekActivity(state);
  const daysThisWeek = week.filter((d) => d.sessions > 0).length;
  const todayMin = Math.round((state.activity[today()]?.seconds ?? 0) / 60);
  const goal = state.settings.dailyMinutes;
  const active = route.name === 'intro' ? 'temario' : route.name;

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-badge">En</span>
        <span className="brand-name">Calma</span>
      </div>
      <nav className="nav" aria-label="Secciones">
        {NAV.map(({ name, label, icon: Icon }) => (
          <button
            key={name}
            className={'nav-item' + (active === name ? ' active' : '')}
            aria-current={active === name ? 'page' : undefined}
            onClick={() => go({ name } as Route)}
          >
            <Icon />
            <span>{label}</span>
            {name === 'errors' && pending > 0 && (
              <span className="badge-count" aria-label={`${pending} pendientes`}>
                {pending}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <div className="side-card">
          <div className="side-card-title">
            <ICalendar size={16} /> {daysThisWeek} de 5 días esta semana
          </div>
          <div className="muted small">
            Hoy · {Math.min(todayMin, 999)} / {goal} min
          </div>
          <Bar value={todayMin / goal} label="Minutos de hoy respecto a tu objetivo" />
        </div>
        <button className="user" onClick={openSettings} title="Ajustes" aria-label={`Ajustes y voz (${state.name})`}>
          <span className="avatar">{state.name.trim()[0]?.toUpperCase()}</span>
          <span className="user-text">
            <strong>{state.name}</strong>
            <span className="muted small">Ajustes y voz</span>
          </span>
          <IGear size={16} className="muted" />
        </button>
      </div>
    </aside>
  );
}
