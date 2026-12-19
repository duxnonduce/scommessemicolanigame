import { NextResponse } from 'next/server';
import { db, leggiImpostazioni } from '@/lib/supabase';
import { ordineValido } from '@/lib/teams';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ errore: 'Richiesta non valida' }, { status: 400 });
  }

  const nome = String(body?.nome || '').trim().replace(/\s+/g, ' ');
  const ordine = body?.ordine;

  if (nome.length < 2 || nome.length > 40) {
    return NextResponse.json({ errore: 'Inserisci nome e cognome (2-40 caratteri)' }, { status: 400 });
  }
  if (!ordineValido(ordine)) {
    return NextResponse.json({ errore: 'Metti in ordine tutte e 4 le squadre' }, { status: 400 });
  }

  try {
    const imp = await leggiImpostazioni();
    if (!imp.aperte) {
      return NextResponse.json({ errore: 'Le scommesse sono chiuse' }, { status: 403 });
    }
    const { error } = await db().from('scommesse').insert({ nome, ordine });
    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { errore: 'Esiste già un pronostico con questo nome. Aggiungi il cognome o un soprannome.' },
          { status: 409 }
        );
      }
      throw error;
    }
    return NextResponse.json({ ok: true, nome, ordine });
  } catch {
    return NextResponse.json({ errore: 'Errore nel salvataggio, riprova' }, { status: 500 });
  }
}
