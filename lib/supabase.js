import { createClient } from '@supabase/supabase-js';

let client;
export function db() {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}

export async function leggiImpostazioni() {
  const { data, error } = await db().from('impostazioni').select('*').eq('id', 1).single();
  if (error) throw error;
  return data;
}

export function isAdmin(req) {
  const pw = req.headers.get('x-admin-password') || '';
  return !!process.env.ADMIN_PASSWORD && pw === process.env.ADMIN_PASSWORD;
}
