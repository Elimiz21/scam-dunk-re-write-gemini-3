import { supabase } from './supabase';
import { User } from '../types';

export async function getCurrentUser(): Promise<User | null> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;

  // Fetch profile details
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  return {
    id: session.user.id,
    email: session.user.email || '',
    plan: profile?.plan || 'FREE',
    billingCustomerId: profile?.payment_status
  };
}

export async function loginWithEmail(email: string) {
  // Magic link login
  const { error } = await supabase.auth.signInWithOtp({ email });
  return { error };
}

export async function logout() {
  await supabase.auth.signOut();
}