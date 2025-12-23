import { createClient } from '@supabase/supabase-js';

// ✅ Read env vars
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// ✅ Hard fail if missing (prevents white screen mystery bugs)
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase environment variables are missing. ' +
    'Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.'
  );
}

// ✅ Create client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
