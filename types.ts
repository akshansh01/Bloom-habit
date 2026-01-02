export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string; // simplistic icon identifier
  goalTimeMinutes: number; // Daily goal in minutes
  goalItemsCount: number; // Daily goal in count
  itemLabel: string; // e.g., "pages", "reps", "glasses"
  color: string; // Hex code or tailwind class reference
  createdDates: string;
}

export interface Entry {
  id: string;
  habitId: string;
  date: string; // ISO Date string YYYY-MM-DD
  timeSpent: number; // Minutes
  itemsCompleted: number; // Count
  notes?: string;
  timestamp: number;
}

export interface UserStats {
  xp: number;
  level: number;
  totalTime: number;
  totalItems: number;
}

export interface AppData {
  habits: Habit[];
  entries: Entry[];
  userStats: UserStats;
}

export type ViewState = 
  | { type: 'dashboard' }
  | { type: 'habit', habitId: string }
  | { type: 'settings' };
