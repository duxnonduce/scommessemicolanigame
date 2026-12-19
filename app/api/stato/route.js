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
    const hint = /impostazioni|scommesse|relation|schema cache|PGRST/i.test(msg)
      ? 'Tabelle non trovate: esegui supabase.sql nel SQL Editor di Supabase'
      : /Invalid API key|JWT|apikey|401/i.test(msg)
      ? 'Chiave Supabase non valida: controlla SUPABASE_SERVICE_ROLE_KEY (deve essere la service_role)'
      : /fetch failed|ENOTFOUND|Invalid URL/i.test(msg)
      ? 'SUPABASE_URL non valido: copia il Project URL da Supabase (https://xxxx.supabase.co)'
      : 'Errore Supabase: ' + msg;
    return NextResponse.json({ errore: hint }, { status: 500 });
  }
}
