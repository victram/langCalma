import { useMemo, useState } from 'react';
import type { Go } from '../App';
import { ICheck, ILock } from '../components/Icons';
import { WORD_CATEGORIES, WORDS, wordKey } from '../content/words';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import { MASTERED, MEDAL_GROUPS, medals, unlockedWeek } from '../lib/wordgame';

type Filter = 'todas' | 'acertadas' | 'pendientes';

export function Achievements({ go }: { go: Go }) {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>('todas');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const week = unlockedWeek(state);
  const unlocked = WORDS.filter((w) => w.week <= week);
  const hits = (id: string) => state.words[id]?.ok ?? 0;
  const known = unlocked.filter((w) => hits(w.id) > 0).length;
  const mastered = unlocked.filter((w) => hits(w.id) >= MASTERED).length;
  const list = medals(state);
  const won = list.filter((m) => m.value >= m.goal).length;
  const q = wordKey(query);

  const cats = useMemo(
    () =>
      WORD_CATEGORIES.map((c) => {
        const words = WORDS.filter((w) => w.cat === c.id);
        const shown = words
          .filter((w) => filter === 'todas' || (filter === 'acertadas' ? hits(w.id) > 0 : hits(w.id) === 0))
          .filter((w) => !q || [...w.en, ...w.es].some((x) => wordKey(x).includes(q)));
        return { c, words, shown, locked: c.week > week, got: words.filter((w) => hits(w.id) > 0).length };
      }),
    [state.words, filter, q, week], // oxlint-disable-line react-hooks/exhaustive-deps -- solo cambia con el progreso del curso
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="h1">Logros</h1>
          <div className="muted">Tus medallas y todas las palabras que has desbloqueado, con las veces que las has acertado.</div>
        </div>
        <button className="btn primary" onClick={() => go({ name: 'game' })}>
          Jugar Contrarreloj
        </button>
      </div>

      <div className="stats four">
        <div className="card stat">
          <div>
            <div className="stat-n">{unlocked.length}</div>
            <div className="muted small">desbloqueadas de {WORDS.length}</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n green-text">{known}</div>
            <div className="muted small">acertadas alguna vez</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n accent">{mastered}</div>
            <div className="muted small">dominadas ({MASTERED}+ aciertos)</div>
          </div>
        </div>
        <div className="card stat">
          <div>
            <div className="stat-n">{state.game.best}</div>
            <div className="muted small">récord · {state.game.plays} partidas</div>
          </div>
        </div>
      </div>

      <div className="row between section-row">
        <h3 className="section-title">Medallas</h3>
        <strong className="accent">
          {won} / {list.length}
        </strong>
      </div>
      {MEDAL_GROUPS.map((gname) => {
        const ms = list.filter((m) => m.group === gname);
        return (
          <div key={gname} className="medal-group">
            <div className="row between">
              <h4 className="medal-group-title">{gname}</h4>
              <span className="muted small">
                {ms.filter((m) => m.value >= m.goal).length} / {ms.length}
              </span>
            </div>
            <div className="medal-grid">
              {ms.map((m) => {
                const done = m.value >= m.goal;
                return (
                  <div key={m.id} className={'card medal' + (done ? ' done' : '')}>
                    <span className="medal-icon">{m.icon}</span>
                    <strong>{m.title}</strong>
                    <span className="muted small">{m.desc}</span>
                    <div className={'bar' + (done ? ' green' : '')}>
                      <div style={{ width: `${Math.min(100, (m.value / m.goal) * 100)}%` }} />
                    </div>
                    <span className="small muted">{done ? 'Conseguida' : `${Math.min(m.value, m.goal)} / ${m.goal}`}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="row between section-row">
        <h3 className="section-title">Mis palabras</h3>
        <div className="row gap">
          <input className="search" placeholder="Buscar en inglés o español…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="seg">
            {(['todas', 'acertadas', 'pendientes'] as Filter[]).map((f) => (
              <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                {f === 'todas' ? 'Todas' : f === 'acertadas' ? 'Acertadas' : 'Sin acertar'}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="muted small">Se desbloquean al llegar a cada unidad del curso (ahora: unidad {week}). Pulsa una palabra para oírla.</p>

      <div className="word-cats">
        {cats.map(({ c, words, shown, locked, got }) => {
          if (locked)
            return (
              <div key={c.id} className="card word-cat locked">
                <div className="row gap">
                  <span className="cat-icon">
                    <ILock size={18} />
                  </span>
                  <strong>{c.name}</strong>
                  <span className="spacer" />
                  <span className="muted small">
                    {words.length} palabras · se desbloquea en la unidad {c.week}
                  </span>
                </div>
              </div>
            );
          if (q && !shown.length) return null;
          const isOpen = open[c.id] ?? !!q;
          return (
            <div key={c.id} className="card word-cat">
              <button className="row gap word-cat-head" onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}>
                <span className="cat-icon">{c.icon}</span>
                <strong>{c.name}</strong>
                <span className="muted small">Unidad {c.week}</span>
                <span className="spacer" />
                <span className="bar mini">
                  <span style={{ width: `${(got / words.length) * 100}%` }} />
                </span>
                <strong className="small">
                  {got}/{words.length}
                </strong>
                <span className="muted">{isOpen ? '▴' : '▾'}</span>
              </button>
              {isOpen && (
                <div className="word-grid">
                  {shown.length === 0 && <p className="muted small">No hay palabras con este filtro.</p>}
                  {shown.map((w) => {
                    const n = hits(w.id);
                    return (
                      <button key={w.id} className={'word-tile' + (n >= MASTERED ? ' mastered' : n > 0 ? ' known' : '')} onClick={() => speak(w.en[0])} title="Oír en inglés">
                        <span className="word-en">{w.en[0]}</span>
                        <span className="muted small">{w.es[0]}</span>
                        <span className="word-hits">
                          {n >= MASTERED && <ICheck size={12} />}×{n}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
