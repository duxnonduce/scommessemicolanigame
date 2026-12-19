import { NextResponse } from 'next/server';
import { db, leggiImpostazioni } from '@/lib/supabase';
import { punti } from '@/lib/teams';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { errore: 'Configurazione mancante: aggiungi SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY su Vercel e fai Redeploy' },
      { status: 500 }
    );
  }
  try {
    const imp = await leggiImpostazioni();
    const { data: righe, error } = await db().from('scommesse').select('nome, ordine');
    if (error) throw error;

    const out = { aperte: imp.aperte, classifica: imp.classifica, totale: righe.length };

    if (imp.classifica) {
      const conPunti = righe.map((r) => ({ nome: r.nome, punti: punti(r.ordine, imp.classifica) }));
      out.vincitori = conPunti.filter((r) => r.punti === 4).map((r) => r.nome);
      if (!out.vincitori.length) {
        const max = Math.max(0, ...conPunti.map((r) => r.punti));
        out.piuVicini = max > 0 ? { punti: max, nomi: conPunti.filter((r) => r.punti === max).map((r) => r.nome) } : null;
      }
    }
    return NextResponse.json(out, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    const msg = String(e?.message || e?.code || e);
    const code = e?.code || '';
    let hint;
    if (code === 'PGRST116' || /permission denied/i.test(msg))
      hint = 'Chiave sbagliata: in SUPABASE_SERVICE_ROLE_KEY serve la service_role (o la Secret key sb_secret_…), non la anon/publishable';
    else if (code === '42P01' || code === 'PGRST205' || /does not exist|Could not find the table/i.test(msg))
      hint = 'Tabelle non trovate in questo progetto: esegui supabase.sql nel progetto di SUPABASE_URL';
    else if (/Invalid API key|JWT|apikey/i.test(msg))
      hint = 'Chiave Supabase non valida: ricopiala da Project Settings → API';
    else if (/fetch failed|ENOTFOUND|Invalid URL/i.test(msg))
      hint = 'SUPABASE_URL non valido: copia il Project URL (https://xxxx.supabase.co)';
    else hint = 'Errore Supabase';
    hint += ' [' + (code ? code + ': ' : '') + msg + ']';
    return NextResponse.json({ errore: hint }, { status: 500 });
  }
}
