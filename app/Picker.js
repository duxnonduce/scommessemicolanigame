'use client';
import { TEAMS, team } from '@/lib/teams';

// Griglia squadre + 4 posizioni. Tocca le squadre nell'ordine 1° → 4°.
export function TeamGrid({ ordine = [], onPick, disabled }) {
  return (
    <div className="teams">
      {TEAMS.map((t) => {
        const pos = ordine.indexOf(t.id);
        return (
          <button
            key={t.id}
            type="button"
            data-id={t.id}
            className={'team' + (pos >= 0 ? ' taken' : '')}
            style={{ background: t.bg, color: t.fg }}
            disabled={disabled}
            onClick={() => onPick && onPick(t.id)}
            aria-label={`${t.nome}: ${t.giocatori.join(' e ')}${pos >= 0 ? `, posizione ${pos + 1}` : ''}`}
          >
            {pos >= 0 && <span className="badge">{pos + 1}°</span>}
            <span className="tname">{t.nome}</span>
            <span className="players">
              {t.giocatori[0]}
              <br />& {t.giocatori[1]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Slots({ ordine = [], onRemove, readOnly }) {
  return (
    <div className="slots">
      {[0, 1, 2, 3].map((i) => {
        const t = ordine[i] ? team(ordine[i]) : null;
        const isNext = !readOnly && i === ordine.length;
        if (!t) {
          return (
            <div key={i} className={'slot' + (isNext ? ' next' : '')}>
              <span className="pos">{i + 1}°</span>
              <span className="sub">{isNext ? 'Tocca una squadra' : '—'}</span>
            </div>
          );
        }
        return (
          <button
            key={i}
            type="button"
            className="slot full"
            style={{ background: t.bg, color: t.fg, outline: t.id === 'bianca' ? '1px solid #d6dde6' : 'none' }}
            onClick={() => !readOnly && onRemove && onRemove(t.id)}
            disabled={readOnly}
          >
            <span className="pos" style={{ background: 'rgba(127,127,127,.22)' }}>{i + 1}°</span>
            <span>
              <span className="who">{t.nome}</span>
              <br />
              <span className="sub">{t.giocatori.join(' & ')}</span>
            </span>
            {!readOnly && <span className="x">Togli</span>}
          </button>
        );
      })}
    </div>
  );
}

// Aggiunge/toglie una squadra dall'ordine
export function toggle(ordine, id) {
  if (ordine.includes(id)) return ordine.filter((x) => x !== id);
  if (ordine.length >= 4) return ordine;
  return [...ordine, id];
}
