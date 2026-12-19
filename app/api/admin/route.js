import { NextResponse } from 'next/server';
import { db, leggiImpostazioni, isAdmin } from '@/lib/supabase';
import { ordineValido, punti } from '@/lib/teams';

export const dynamic = 'force-dynamic';

const vietato = () => NextResponse.json({ errore: 'Password errata' }, { status: 401 });

export async function GET(req) {
  if (!isAdmin(req)) return vietato();
  try {
    const imp = await leggiImpostazioni();
    const { data, error } = await db()
      .from('scommesse')
      .select('id, nome, ordine, creato_il')
      .order('creato_il', { ascending: true });
    if (error) throw error;
    const scommesse = data.map((r) => ({ ...r, punti: imp.classifica ? punti(r.ordine, imp.classifica) : null }));
    return NextResponse.json({ impostazioni: imp, scommesse }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ errore: 'Errore di lettura' }, { status: 500 });
  }
}

// azioni: { azione: 'apri' | 'chiudi' | 'classifica' | 'azzera-classifica' | 'elimina', ... }
export async function POST(req) {
  if (!isAdmin(req)) return vietato();
  const body = await req.json().catch(() => ({}));
  const t = db();
  let res;

  switch (body.azione) {
    case 'apri':
      res = await t.from('impostazioni').update({ aperte: true, aggiornato_il: new Date().toISOString() }).eq('id', 1);
      break;
    case 'chiudi':
      res = await t.from('impostazioni').update({ aperte: false, aggiornato_il: new Date().toISOString() }).eq('id', 1);
      break;
    case 'classifica':
      if (!ordineValido(body.classifica)) {
        return NextResponse.json({ errore: 'Classifica non valida' }, { status: 400 });
      }
      res = await t
        .from('impostazioni')
        .update({ classifica: body.classifica, aperte: false, aggiornato_il: new Date().toISOString() })
        .eq('id', 1);
      break;
    case 'azzera-classifica':
      res = await t.from('impostazioni').update({ classifica: null, aggiornato_il: new Date().toISOString() }).eq('id', 1);
      break;
    case 'elimina':
      if (!body.id) return NextResponse.json({ errore: 'Id mancante' }, { status: 400 });
      res = await t.from('scommesse').delete().eq('id', body.id);
      break;
    default:
      return NextResponse.json({ errore: 'Azione sconosciuta' }, { status: 400 });
  }

  if (res.error) return NextResponse.json({ errore: 'Operazione non riuscita' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
