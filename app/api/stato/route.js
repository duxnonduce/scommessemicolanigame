import { NextResponse } from 'next/server';
import { db, leggiImpostazioni } from '@/lib/supabase';
import { punti } from '@/lib/teams';

export const dynamic = 'force-dynamic';

export async function GET() {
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
    return NextResponse.json({ errore: 'Servizio non disponibile' }, { status: 500 });
  }
}
