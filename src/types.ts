export interface MandalaLayer {
  id: string;
  d: string;
}

export interface MandalaDefinition {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  viewBox: string;
  paths: MandalaLayer[];
}

export interface UserArtwork {
  id: string;
  userId: string;
  mandalaId: string;
  colors: Record<string, string>; // pathId -> color hex
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  synced: boolean;
}

export interface UserProgress {
  userId: string;
  totalCompleted: number;
  currentStreak: number;
  lastActivity: number;
  dailyChallengeCompleted: boolean;
}

export interface DailyChallenge {
  id: string;
  mandalaId: string;
  date: string; // YYYY-MM-DD
}
