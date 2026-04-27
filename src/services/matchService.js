/**
 * matchService.js — Data access layer (Supabase).
 *
 * Functions return Promises that mirror the original async API so component
 * code stays unchanged. The DB schema uses snake_case columns; we map them
 * here to the camelCase shape the UI expects.
 */

import { supabase } from './supabaseClient';

// ─── Mapping helpers ────────────────────────────────────────────────────────

function mapMatchRow(row) {
  const hasResult =
    row.status === 'played' && row.goals_a !== null && row.goals_b !== null;
  return {
    id: row.id,
    group: row.group_name,
    matchday: row.matchday,
    teamA: { name: row.team_a_name, flag: row.team_a_flag, code: row.team_a_code },
    teamB: { name: row.team_b_name, flag: row.team_b_flag, code: row.team_b_code },
    date: row.match_date,
    time: row.match_time,
    venue: row.venue,
    status: row.status,
    result: hasResult ? { goalsA: row.goals_a, goalsB: row.goals_b } : null,
  };
}

// ─── Matches ────────────────────────────────────────────────────────────────

export async function getMatches() {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .order('match_date', { ascending: true })
    .order('match_time', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(mapMatchRow);
}

// ─── Predictions ────────────────────────────────────────────────────────────

export async function getPredictions(userId) {
  if (!userId) return {};
  const { data, error } = await supabase
    .from('predictions')
    .select('match_id, goals_a, goals_b, saved_at')
    .eq('user_id', userId);
  if (error) throw new Error(error.message);

  const result = {};
  for (const row of data) {
    result[row.match_id] = {
      goalsA: row.goals_a,
      goalsB: row.goals_b,
      savedAt: row.saved_at,
    };
  }
  return result;
}

export async function savePrediction(userId, matchId, goalsA, goalsB) {
  if (!userId) throw new Error('Tenés que iniciar sesión para guardar pronósticos');

  const { data, error } = await supabase
    .from('predictions')
    .upsert(
      {
        user_id: userId,
        match_id: matchId,
        goals_a: Number(goalsA),
        goals_b: Number(goalsB),
        saved_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,match_id' }
    )
    .select()
    .single();
  if (error) throw new Error(error.message);

  return {
    goalsA: data.goals_a,
    goalsB: data.goals_b,
    savedAt: data.saved_at,
  };
}

export async function deletePrediction(userId, matchId) {
  if (!userId) return;
  const { error } = await supabase
    .from('predictions')
    .delete()
    .eq('user_id', userId)
    .eq('match_id', matchId);
  if (error) throw new Error(error.message);
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export async function getLeaderboard() {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('username, total, exact, partial, wrong, pending')
    .order('total', { ascending: false })
    .order('exact', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}
