import { supabase } from './supabaseClient';

const DISPLAY_NAME_MIN = 2;
const DISPLAY_NAME_MAX = 20;

function validateDisplayName(name) {
  const trimmed = (name ?? '').trim();
  if (!trimmed) throw new Error('El nombre no puede estar vacío');
  if (trimmed.length < DISPLAY_NAME_MIN) throw new Error(`Mínimo ${DISPLAY_NAME_MIN} caracteres`);
  if (trimmed.length > DISPLAY_NAME_MAX) throw new Error(`Máximo ${DISPLAY_NAME_MAX} caracteres`);
  return trimmed;
}

function validateEmail(email) {
  const trimmed = (email ?? '').trim();
  if (!trimmed) throw new Error('Ingresá tu email');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) throw new Error('Email inválido');
  return trimmed;
}

function validatePassword(password) {
  if (!password) throw new Error('Ingresá tu contraseña');
  if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres');
  return password;
}

async function loadProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

function toAppUser(authUser, profile) {
  if (!authUser) return null;
  return {
    id: authUser.id,
    email: authUser.email,
    displayName: profile?.display_name ?? authUser.email,
  };
}

export async function register(email, password, displayName) {
  const cleanEmail = validateEmail(email);
  validatePassword(password);
  const cleanName = validateDisplayName(displayName);

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: { data: { display_name: cleanName } },
  });
  if (error) {
    if (/duplicate key|profiles_display_name_key/i.test(error.message)) {
      throw new Error('Ese nombre ya está en uso, elegí otro');
    }
    throw new Error(error.message);
  }

  const needsConfirmation = !data.session;
  return { needsConfirmation, email: cleanEmail };
}

export async function login(email, password) {
  const cleanEmail = validateEmail(email);
  validatePassword(password);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error) {
    if (/Email not confirmed/i.test(error.message)) {
      throw new Error('Tenés que confirmar tu email antes de iniciar sesión');
    }
    if (/Invalid login credentials/i.test(error.message)) {
      throw new Error('Email o contraseña incorrectos');
    }
    throw new Error(error.message);
  }

  const profile = await loadProfile(data.user.id);
  return toAppUser(data.user, profile);
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function getCurrentUser() {
  // getSession reads from localStorage without a network call, avoiding lock contention
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;
  const profile = await loadProfile(session.user.id);
  return toAppUser(session.user, profile);
}

/**
 * Subscribe to auth state changes. Calls `cb(user | null)` on every change.
 * Returns an unsubscribe function.
 */
export function onAuthStateChange(cb) {
  const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
    // INITIAL_SESSION is handled by getCurrentUser() on mount to guarantee
    // setLoading(false) runs even in React StrictMode (double-mount).
    if (event === 'INITIAL_SESSION') return;

    if (!session?.user) {
      cb(null);
      return;
    }
    const profile = await loadProfile(session.user.id);
    cb(toAppUser(session.user, profile));
  });
  return () => data.subscription.unsubscribe();
}
