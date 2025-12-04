import { createClient } from '@supabase/supabase-js';

// Configuration for "new scam dunk gemini 3 pro"
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nzerrwzxysfmuslnefrl.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56ZXJyd3p4eXNmbXVzbG5lZnJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MDEwNDgsImV4cCI6MjA4MDM3NzA0OH0.tZ58i0o3pIdlwWurZN_2X1vd5jEA3E3IsSxOkjv5N1o';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase Environment Variables missing.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);