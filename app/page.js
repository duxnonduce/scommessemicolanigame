'use client';
import { useEffect, useState, useCallback } from 'react';
import { TeamGrid, Slots, toggle } from './Picker';

const KEY = 'torneo-scommessa';

function leggiLocale() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
function salvaLocale(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}

export default function Home() {
  const [stato, setStato] = useState(null);
  const [ordine, setOrdine] = useState([]);
  const [nome, setNome] = useState('');
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState('');
  const [mia, setMia] = useState(null);
  const [erroreStato, setErroreStato] = useState('');

  const carica = useCallback(async () => {
    try {
      const r = await fetch('/api/stato', { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setStato(j); setErroreStato(''); }
      else setErroreStato(j.errore || 'Sito momentaneamente non disponibile');
    } catch {
      setErroreStato('Connessione assente, riprovo…');
    }
  }, []);

  useEffect(() => {
    setMia(leggiLocale());
    carica();
    const t = setInterval(carica, 8000);
    return () => clearInterval(t);
  }, [carica]);

  const aperte = stato?.aperte;
  const classifica = stato?.classifica;
  const puoGiocare = aperte && !mia;

  async function invia(e) {
    e.preventDefault();
    setErrore('');
    if (nome.trim().length < 2) return setErrore('Scrivi il tuo nome e cognome');
    if (ordine.length !== 4) return setErrore('Metti in ordine tutte e 4 le squadre');
    setInvio(true);
    try {
      const r = await fetch('/api/scommessa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, ordine }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErrore(j.errore || 'Errore, riprova');
        if (r.status === 403) carica();
      } else {
        const v = { nome: j.nome, ordine: j.ordine };
        salvaLocale(v);
        setMia(v);
        carica();
      }
    } catch {
      setErrore('Connessione assente, riprova');
    } finally {
      setInvio(false);
    }
  }

  return (
    <main>
      <header className="top">
        <p className="kicker">Inaugurazione KickOff Sport Center</p>
        <h1>Indovina la classifica</h1>
        <p className="lead">
          Quattro coppie, un torneo di doppio. Metti le squadre in ordine dal 1° al 4° posto: chi indovina la
          classifica esatta vince i premi.
        </p>
      </header>

      {classifica && <Risultati stato={stato} mia={mia} />}

      <h2>{puoGiocare ? 'Tocca le squadre in ordine' : 'Le squadre'}</h2>
      <TeamGrid
        ordine={puoGiocare ? ordine : classifica || mia?.ordine || []}
        disabled={!puoGiocare}
        onPick={(id) => setOrdine((o) => toggle(o, id))}
      />

      {stato === null && !erroreStato && <p className="count">Caricamento…</p>}
      {stato === null && erroreStato && <p className="err">{erroreStato}</p>}

      {puoGiocare && (
        <form onSubmit={invia} noValidate>
          <Slots ordine={ordine} onRemove={(id) => setOrdine((o) => toggle(o, id))} />
          <p className="hint">Tocca una squadra già scelta per toglierla.</p>

          <label htmlFor="nome">Il tuo nome e cognome</label>
          <input
            id="nome"
            type="text"
            autoComplete="name"
            maxLength={40}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Es. Mario Rossi"
          />

          {errore && <p className="err">{errore}</p>}
          <button className="btn" disabled={invio || ordine.length !== 4 || nome.trim().length < 2}>
            {invio ? 'Invio…' : 'Invia il mio pronostico'}
          </button>
          {stato && <p className="count">{stato.totale} pronostici inviati finora</p>}
        </form>
      )}

      {mia && !classifica && (
        <div className="banner ok">
          <h3>Pronostico inviato, {mia.nome}!</h3>
          <p>Ecco il tuo ordine. In bocca al lupo!</p>
        </div>
      )}
      {mia && !classifica && <Slots ordine={mia.ordine} readOnly />}

      {stato && !aperte && !classifica && !mia && (
        <div className="banner">
          <h3>Scommesse chiuse</h3>
          <p>Il torneo è in corso. La classifica finale apparirà qui.</p>
        </div>
      )}
      {stato && !aperte && !classifica && (
        <p className="count">{stato.totale} pronostici in gara</p>
      )}

      <p className="foot">Torneo di inaugurazione · KickOff Sport Center, Cavallino</p>
    </main>
  );
}

function Risultati({ stato, mia }) {
  const { vincitori = [], piuVicini, classifica } = stato;
  const vinto = mia && vincitori.some((n) => n.toLowerCase() === mia.nome.toLowerCase());
  return (
    <>
      <div className="banner ok">
        <h3>{vincitori.length ? (vincitori.length === 1 ? 'Ha indovinato:' : 'Hanno indovinato:') : 'Nessuno ha indovinato la classifica esatta'}</h3>
        {vincitori.length > 0 && <p className="winners">{vincitori.join(', ')}</p>}
        {!vincitori.length && piuVicini && (
          <p>
            I più vicini ({piuVicini.punti} posizion{piuVicini.punti === 1 ? 'e' : 'i'} su 4):{' '}
            <strong>{piuVicini.nomi.join(', ')}</strong>
          </p>
        )}
        {vinto && <p style={{ marginTop: 8 }}><strong>Complimenti {mia.nome}, hai vinto!</strong></p>}
      </div>
      <h2>Classifica finale</h2>
      <Slots ordine={classifica} readOnly />
    </>
  );
}
