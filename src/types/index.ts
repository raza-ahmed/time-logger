export interface WeeklyGoal {
  hours: number;
  updatedAt: string;
}

export interface TimeLog {
  id: string;
  date: string; // YYYY-MM-DD
  hours: number;
  note?: string;
  createdAt: string;
}

export type RootTabParamList = {
  Home: undefined;
  Log: { date?: string } | undefined;
  Stats: undefined;
  Goal: undefined;
};
