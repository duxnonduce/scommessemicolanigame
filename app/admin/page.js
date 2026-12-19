'use client';
import { useEffect, useState, useCallback } from 'react';
import { TeamGrid, Slots, toggle } from '../Picker';
import { team } from '@/lib/teams';

const PKEY = 'torneo-admin-pw';

export default function Admin() {
  const [pw, setPw] = useState('');
  const [ok, setOk] = useState(false);
  const [dati, setDati] = useState(null);
  const [errore, setErrore] = useState('');
  const [finale, setFinale] = useState([]);
  const [busy, setBusy] = useState(false);
  const [conferma, setConferma] = useState(null);

  const carica = useCallback(async (password) => {
    const r = await fetch('/api/admin', { headers: { 'x-admin-password': password }, cache: 'no-store' });
    if (r.status === 401) { setOk(false); setErrore('Password errata'); return false; }
    if (!r.ok) { setErrore('Errore di lettura'); return false; }
    setDati(await r.json());
    setErrore('');
    return true;
  }, []);

  useEffect(() => {
    let p = '';
    try { p = sessionStorage.getItem(PKEY) || ''; } catch {}
    if (p) { setPw(p); carica(p).then((v) => setOk(v)); }
  }, [carica]);

  useEffect(() => {
    if (!ok) return;
    const t = setInterval(() => carica(pw), 5000);
    return () => clearInterval(t);
  }, [ok, pw, carica]);

  async function entra(e) {
    e.preventDefault();
    const v = await carica(pw);
    setOk(v);
    if (v) { try { sessionStorage.setItem(PKEY, pw); } catch {} }
  }

  async function azione(body) {
    setBusy(true);
    try {
      const r = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': pw },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setErrore(j.errore || 'Errore');
      await carica(pw);
    } finally {
      setBusy(false);
      setConferma(null);
    }
  }

  if (!ok) {
    return (
      <main>
        <header className="top">
          <p className="kicker">Area riservata</p>
          <h1>Admin scommesse</h1>
        </header>
        <form onSubmit={entra}>
          <label htmlFor="pw">Password</label>
          <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          {errore && <p className="err">{errore}</p>}
          <button className="btn">Entra</button>
        </form>
      </main>
    );
  }

  const imp = dati?.impostazioni;
  const lista = dati?.scommesse || [];
  const ordinata = imp?.classifica ? [...lista].sort((a, b) => b.punti - a.punti) : [...lista].reverse();
  const esatti = lista.filter((s) => s.punti === 4);

  return (
    <main>
      <header className="top">
        <p className="kicker">Admin</p>
        <h1>Scommesse torneo</h1>
      </header>

      {imp && (
        <div className="banner">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span>
              Stato:{' '}
              <span className={'pill ' + (imp.aperte ? 'on' : 'off')}>{imp.aperte ? 'APERTE' : 'CHIUSE'}</span>
            </span>
            <strong>{lista.length} pronostici</strong>
          </div>
          {imp.aperte ? (
            conferma === 'chiudi' ? (
              <div className="row" style={{ marginTop: 14 }}>
                <span>Chiudere le scommesse adesso?</span>
                <button className="btn small danger" disabled={busy} onClick={() => azione({ azione: 'chiudi' })}>Sì, chiudi</button>
                <button className="btn small ghost" onClick={() => setConferma(null)}>Annulla</button>
              </div>
            ) : (
              <button className="btn danger" onClick={() => setConferma('chiudi')}>Chiudi le scommesse</button>
            )
          ) : (
            <button className="btn ghost" disabled={busy} onClick={() => azione({ azione: 'apri' })}>Riapri le scommesse</button>
          )}
        </div>
      )}
      {errore && <p className="err">{errore}</p>}

      <h2>Classifica finale</h2>
      {imp?.classifica ? (
        <>
          <Slots ordine={imp.classifica} readOnly />
          <div className="banner ok">
            <h3>{esatti.length ? `Classifica esatta: ${esatti.length}` : 'Nessuno ha la classifica esatta'}</h3>
            {esatti.length > 0 && <p className="winners">{esatti.map((s) => s.nome).join(', ')}</p>}
          </div>
          <button className="btn ghost" disabled={busy} onClick={() => { setFinale([]); azione({ azione: 'azzera-classifica' }); }}>
            Modifica classifica
          </button>
        </>
      ) : (
        <>
          <p className="hint" style={{ marginTop: 0 }}>A torneo finito, tocca le squadre dalla 1ª alla 4ª e pubblica: i vincitori compaiono subito sul sito.</p>
          <TeamGrid ordine={finale} onPick={(id) => setFinale((o) => toggle(o, id))} />
          <Slots ordine={finale} onRemove={(id) => setFinale((o) => toggle(o, id))} />
          {conferma === 'pubblica' ? (
            <div className="row" style={{ marginTop: 14 }}>
              <span>Pubblicare questa classifica?</span>
              <button className="btn small" disabled={busy} onClick={() => azione({ azione: 'classifica', classifica: finale })}>Sì, pubblica</button>
              <button className="btn small ghost" onClick={() => setConferma(null)}>Annulla</button>
            </div>
          ) : (
            <button className="btn" disabled={finale.length !== 4} onClick={() => setConferma('pubblica')}>
              Pubblica classifica e vincitori
            </button>
          )}
        </>
      )}

      <h2>Pronostici ({lista.length})</h2>
      {!lista.length && <p className="hint">Ancora nessun pronostico.</p>}
      <div className="list">
        {ordinata.map((s) => (
          <div key={s.id} className={'bet' + (s.punti === 4 ? ' win' : '')}>
            <span className="n">{s.nome}</span>
            <span>
              {s.punti !== null && <span className="score">{s.punti}/4 </span>}
              {conferma === s.id ? (
                <>
                  <button className="del" style={{ color: '#ff8a80' }} onClick={() => azione({ azione: 'elimina', id: s.id })}>Conferma</button>
                  <button className="del" onClick={() => setConferma(null)}>No</button>
                </>
              ) : (
                <button className="del" onClick={() => setConferma(s.id)}>Elimina</button>
              )}
            </span>
            <span className="o">
              {s.ordine.map((id, i) => {
                const t = team(id);
                const hit = imp?.classifica && imp.classifica[i] === id;
                return (
                  <span key={i} className={'chip' + (hit ? ' hit' : '')} style={{ background: t.bg, color: t.fg }}>
                    {i + 1}° {t.nome.replace('Squadra ', '')}
                  </span>
                );
              })}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
