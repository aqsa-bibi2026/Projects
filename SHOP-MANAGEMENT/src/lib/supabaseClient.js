import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error(
    'Missing Supabase environment variables. Check that your .env file has VITE_SUPABASE_URL and VITE_SUPABASE_KEY, and restart the dev server.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseKey)
