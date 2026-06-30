import { supabase } from "./supabase";

// ---- Habits ---------------------------------------------------------------

export async function fetchHabits(userId) {
  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Fehler beim Laden der Habits:", error);
    return [];
  }
  return data.map(rowToHabit);
}

export async function insertHabit(userId, habit) {
  const { data, error } = await supabase
    .from("habits")
    .insert({
      user_id: userId,
      name: habit.name,
      skill_key: habit.skillKey,
      level: habit.level,
      xp: habit.xp,
      streak: habit.streak,
      log: habit.log,
    })
    .select()
    .single();

  if (error) {
    console.error("Fehler beim Anlegen der Habit:", error);
    return null;
  }
  return rowToHabit(data);
}

export async function updateHabit(habitId, partial) {
  const payload = {};
  if (partial.level !== undefined) payload.level = partial.level;
  if (partial.xp !== undefined) payload.xp = partial.xp;
  if (partial.streak !== undefined) payload.streak = partial.streak;
  if (partial.log !== undefined) payload.log = partial.log;
  if (partial.name !== undefined) payload.name = partial.name;

  const { error } = await supabase.from("habits").update(payload).eq("id", habitId);

  if (error) {
    console.error("Fehler beim Aktualisieren der Habit:", error);
  }
}

export async function deleteHabitRow(habitId) {
  const { error } = await supabase.from("habits").delete().eq("id", habitId);
  if (error) {
    console.error("Fehler beim Löschen der Habit:", error);
  }
}

function rowToHabit(row) {
  return {
    id: row.id,
    name: row.name,
    skillKey: row.skill_key,
    level: row.level,
    xp: row.xp,
    streak: row.streak,
    log: row.log || {},
  };
}

// ---- Profile / Trial & Subscription ----------------------------------------

export async function fetchProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();

  if (error) {
    console.error("Fehler beim Laden des Profils:", error);
    return null;
  }
  return data;
}

export async function ensureProfile(userId) {
  const { data: existing } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (existing) return;

  const { error } = await supabase.from("profiles").insert({
    id: userId,
    trial_started_at: new Date().toISOString(),
    is_paid: false,
  });

  if (error) {
    console.error("Fehler beim Anlegen des Profils:", error);
  }
}

export function trialDaysLeft(profile) {
  if (!profile || !profile.trial_started_at) return 0;
  const start = new Date(profile.trial_started_at);
  const now = new Date();
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return Math.max(0, 7 - diffDays);
}
