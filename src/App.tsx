import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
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

export type Route =
  | { name: 'home' }
  | { name: 'temario'; week?: number }
  | { name: 'intro'; lessonId: string }
  | { name: 'player'; mode: 'lesson'; lessonId: string }
  | { name: 'player'; mode: 'review'; tag?: string }
  | { name: 'writing' }
  | { name: 'errors' }
  | { name: 'progress' }
  | { name: 'game' }
  | { name: 'achievements' };

export type Go = (r: Route) => void;

export default function App() {
  const { state } = useStore();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!state.name) return <Onboarding />;

  const go: Go = (r) => {
    setRoute(r);
    document.querySelector('.main')?.scrollTo(0, 0);
  };

  // El reproductor de sesión ocupa toda la ventana, como en el diseño.
  if (route.name === 'player') {
    return (
      <Player
        key={route.mode === 'lesson' ? route.lessonId : 'review-' + (route.tag ?? '')}
        route={route}
        go={go}
      />
    );
  }

  return (
    <div className="shell">
      <Sidebar route={route} go={go} openSettings={() => setSettingsOpen(true)} />
      <main className="main">
        {route.name === 'home' && <Home go={go} />}
        {route.name === 'temario' && <Temario go={go} focusWeek={route.week} />}
        {route.name === 'intro' && <LessonIntro lessonId={route.lessonId} go={go} />}
        {route.name === 'writing' && <Writing />}
        {route.name === 'errors' && <Mistakes go={go} />}
        {route.name === 'progress' && <Progress go={go} />}
        {route.name === 'game' && <WordGame go={go} />}
        {route.name === 'achievements' && <Achievements go={go} />}
      </main>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
