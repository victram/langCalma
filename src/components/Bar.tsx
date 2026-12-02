// Barra de progreso accesible: el lector de pantalla anuncia qué mide y el porcentaje.
export function Bar({ value, label, tone, mini }: { value: number; label: string; tone?: 'green' | 'red'; mini?: boolean }) {
  const pct = Math.max(0, Math.min(100, (Number.isFinite(value) ? value : 0) * 100));
  const Tag = mini ? 'span' : 'div';
  return (
    <Tag
      className={'bar' + (mini ? ' mini' : '') + (tone === 'green' ? ' green' : '')}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <Tag className={tone === 'red' ? 'red' : undefined} style={{ width: `${pct}%` }} />
    </Tag>
  );
}
