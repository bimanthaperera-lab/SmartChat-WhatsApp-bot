import { supabase, Tenant } from './supabase';

// ============================================
// Auth Helper Functions
// ============================================

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

export async function getCurrentSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
}

// ============================================
// Get tenant for the current logged-in user
// ============================================
export async function getTenantForUser(): Promise<Tenant | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('owner_user_id', user.id)
    .single();

  if (error) {
    console.error('Error fetching tenant:', error);
    return null;
  }

  return data as Tenant;
}
