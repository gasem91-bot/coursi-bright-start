// Completed levels arrive lowest first; show only the highest, then real reminders, three at most.
export function prioritizeDashboardAlerts<T>(completedLevels: T[], reminders: T[]): T[] {
  return [...completedLevels.slice(-1), ...reminders].slice(0, 3);
}
