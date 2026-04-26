import AsyncStorage from '@react-native-async-storage/async-storage';
import { WeeklyGoal, TimeLog } from '../types';

const KEYS = {
  GOAL: '@time_logger:goal',
  LOGS: '@time_logger:logs',
};

export async function getGoal(): Promise<WeeklyGoal | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.GOAL);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function saveGoal(goal: WeeklyGoal): Promise<void> {
  await AsyncStorage.setItem(KEYS.GOAL, JSON.stringify(goal));
}

export async function getLogs(): Promise<TimeLog[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function upsertLog(log: TimeLog): Promise<void> {
  const logs = await getLogs();
  const idx = logs.findIndex((l) => l.date === log.date);
  if (idx >= 0) {
    logs[idx] = log;
  } else {
    logs.push(log);
  }
  await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(logs));
}

export async function deleteLog(id: string): Promise<void> {
  const logs = await getLogs();
  await AsyncStorage.setItem(
    KEYS.LOGS,
    JSON.stringify(logs.filter((l) => l.id !== id))
  );
}
