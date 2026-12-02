export interface LearningStreakRecord {
  streak_days?: number | null;
  last_active_date?: string | null;
}

// Every page shows this one saved count; no page computes its own.
export function savedLearningStreak(profile: LearningStreakRecord | null | undefined): number {
  return profile?.streak_days ?? 0;
}

// Existing policy: one count per UTC day visited; a missed day restarts at 1.
export function nextLearningStreak(profile: LearningStreakRecord, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
  if (profile.last_active_date === today) return null;
  return {
    streak_days: profile.last_active_date === yesterday ? savedLearningStreak(profile) + 1 : 1,
    last_active_date: today,
  };
}
