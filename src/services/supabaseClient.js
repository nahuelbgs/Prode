import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Copiá .env.example a .env y completá los valores.'
  );
}

// Anchor the client to globalThis so Vite HMR doesn't create multiple instances.
// Disable the Web Locks-based auth lock: this is a single-tab app and the lock
// can hang silently on page reload (causing the loading spinner to never resolve).
if (!globalThis.__supabaseClient) {
  globalThis.__supabaseClient = createClient(url, anonKey, {
    auth: {
      lock: async (_name, _acquireTimeout, fn) => fn(),
    },
  });
}

export const supabase = globalThis.__supabaseClient;
