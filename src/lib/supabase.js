// Check if Supabase is available
const hasSupabaseKeys = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                        process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project.supabase.co' &&
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your_supabase_anon_key_here';

let supabase = null;
let supabaseAdmin = null;

if (hasSupabaseKeys) {
  try {
    const { createClient } = require('@supabase/supabase-js');
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Server-side client with service role key
    supabaseAdmin = createClient(
      supabaseUrl,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
  } catch (error) {
    console.warn('Supabase not available:', error.message);
  }
}

// Fallback functions for development
const createFallbackClient = () => ({
  from: () => ({
    select: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: null, error: null })
      }),
      insert: () => Promise.resolve({ error: null }),
      update: () => ({
        eq: () => Promise.resolve({ error: null })
      }),
      upsert: () => Promise.resolve({ error: null })
    }),
    rpc: () => Promise.resolve({ error: null })
  })
});

if (!supabase) {
  supabase = createFallbackClient();
}

if (!supabaseAdmin) {
  supabaseAdmin = createFallbackClient();
}

export { supabase, supabaseAdmin }; 