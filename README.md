# Indovina la classifica — Torneo inaugurazione Micolani Tennis

Sito per raccogliere i pronostici sul torneo di doppio (4 coppie). Ognuno mette in ordine le squadre dal 1° al 4° posto e scrive il proprio nome; chi indovina la classifica esatta vince.

- `/` — pagina pubblica (da mettere nel QR code)
- `/admin` — pannello admin (password)

## Messa online (3 passaggi)

1. **Supabase** → crea un progetto → SQL Editor → incolla `supabase.sql` → Run.
2. **GitHub** → nuovo repository → trascina dentro tutti i file di questa cartella.
3. **Vercel** → Import del repository → in *Environment Variables* aggiungi:
   - `SUPABASE_URL` — Project Settings → API → Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API → service_role (segreta: solo su Vercel)
   - `ADMIN_PASSWORD` — una password a tua scelta per `/admin`

   Poi Deploy.

## Durante l'evento

- Le scommesse partono **aperte**.
- In `/admin` premi **Chiudi le scommesse** quando vuoi: da quel momento il sito non accetta più pronostici (il controllo avviene sul server).
- A torneo finito, sempre in `/admin`, tocca le squadre in ordine e premi **Pubblica classifica e vincitori**: sulla pagina pubblica compaiono la classifica e i nomi di chi ha indovinato. Se nessuno l'ha indovinata esatta, il sito mostra i più vicini (posizioni azzeccate).
- Dall'admin puoi eliminare pronostici doppi o di prova.

Un nome può inviare un solo pronostico (maiuscole/minuscole ignorate).

## Prima dell'evento

Per azzerare i pronostici di prova, nel SQL Editor:

```sql
delete from scommesse;
update impostazioni set aperte = true, classifica = null where id = 1;
```
