import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { useStore } from './lib/store';
import { Achievements } from './screens/Achievements';
import { Home } from './screens/Home';
import { LessonIntro } from './screens/LessonIntro';
import { Mistakes } from './screens/Mistakes';
import { Onboarding } from './screens/Onboarding';
import { Player } from './screens/Player';
import { Progress } from './screens/Progress';
import { SettingsModal } from './screens/Settings';
import { Temario } from './screens/Temario';
import { WordGame } from './screens/WordGame';
import { Writing } from './screens/Writing';
import { Placement } from './screens/Placement';
import { Cloze } from './screens/Cloze';

export type Route =
  | { name: 'home' }
  | { name: 'temario'; week?: number }
  | { name: 'intro'; lessonId: string }
  | { name: 'player'; mode: 'lesson'; lessonId: string }
  | { name: 'player'; mode: 'review'; tag?: string }
  | { name: 'player'; mode: 'dictation' }
  | { name: 'player'; mode: 'daily' }
  | { name: 'player'; mode: 'exam'; week: number; n?: number }
  | { name: 'cloze' }
  | { name: 'writing' }
  | { name: 'errors' }
  | { name: 'progress' }
  | { name: 'game' }
  | { name: 'achievements' }
  | { name: 'placement' };

export type Go = (r: Route) => void;

const TITLES: Record<Route['name'], string> = {
  home: 'Inicio',
  temario: 'Temario',
  intro: 'Sesión',
  player: 'Sesión',
  writing: 'Escribir',
  errors: 'Mis errores',
  progress: 'Progreso',
  game: 'Contrarreloj',
  achievements: 'Logros',
  placement: 'Examen de nivel',
  cloze: 'Completar frases',
};

export default function App() {
  const { state } = useStore();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Título de la ventana según la pantalla (lo anuncian los lectores de pantalla).
  useEffect(() => {
    document.title = `${TITLES[route.name]} · Calma`;
  }, [route.name]);

  if (!state.name) return <Onboarding />;

  const go: Go = (r) => {
    setRoute(r);
    const main = document.querySelector<HTMLElement>('.main');
    main?.scrollTo(0, 0);
    // Si se navega desde el menú, el foco pasa al contenido nuevo.
    if (document.activeElement?.closest('.bottom-nav')) requestAnimationFrame(() => main?.focus({ preventScroll: true }));
  };

  // El reproductor de sesión ocupa toda la ventana, como en el diseño.
  // El examen de nivel también ocupa toda la ventana.
  if (route.name === 'placement') return <Placement go={go} />;

  if (route.name === 'player') {
    return (
      <Player
        key={
          route.mode === 'lesson'
            ? route.lessonId
            : route.mode === 'exam'
              ? `exam-${route.week}-${route.n ?? 0}`
              : route.mode === 'dictation' || route.mode === 'daily'
                ? route.mode
                : 'review-' + (route.tag ?? '')
        }
        route={route}
        go={go}
      />
    );
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <main className="main" id="main" tabIndex={-1}>
        {route.name === 'home' && <Home go={go} />}
        {route.name === 'temario' && <Temario go={go} focusWeek={route.week} />}
        {route.name === 'intro' && <LessonIntro lessonId={route.lessonId} go={go} />}
        {route.name === 'writing' && <Writing />}
        {route.name === 'errors' && <Mistakes go={go} />}
        {route.name === 'progress' && <Progress go={go} />}
        {route.name === 'game' && <WordGame go={go} />}
        {route.name === 'achievements' && <Achievements go={go} />}
        {route.name === 'cloze' && <Cloze go={go} />}
      </main>
      <BottomNav route={route} go={go} openSettings={() => setSettingsOpen(true)} />
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
