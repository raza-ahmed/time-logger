import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

import WeeklyProgressRing from '../components/WeeklyProgressRing';
import { getGoal, getLogs } from '../utils/storage';
import { getWeekDates, displayDate, todayStr } from '../utils/dateUtils';
import { WeeklyGoal, TimeLog, RootTabParamList } from '../types';
import { Colors } from '../theme/colors';

type NavProp = BottomTabNavigationProp<RootTabParamList>;

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const [goal, setGoal] = useState<WeeklyGoal | null>(null);
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [g, l] = await Promise.all([getGoal(), getLogs()]);
    setGoal(g);
    setLogs(l);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const weekDates = getWeekDates();
  const today = todayStr();
  const weekLogs = weekDates.map((date) => ({
    date,
    log: logs.find((l) => l.date === date),
  }));
  const weekHours = weekLogs.reduce((sum, { log }) => sum + (log?.hours ?? 0), 0);
  const goalHours = goal?.hours ?? 0;
  const todayLogged = logs.some((l) => l.date === today);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.accent}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.date}>{format(new Date(), 'EEEE, MMMM d')}</Text>
          </View>
        </View>

        {/* Weekly Progress Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>THIS WEEK</Text>

          {goalHours > 0 ? (
            <>
              <View style={styles.ringRow}>
                <WeeklyProgressRing current={weekHours} goal={goalHours} />
                <View style={styles.ringStats}>
                  <View style={styles.ringStat}>
                    <Text style={styles.ringStatValue}>{weekHours}</Text>
                    <Text style={styles.ringStatLabel}>Logged</Text>
                  </View>
                  <View style={styles.ringStat}>
                    <Text style={styles.ringStatValue}>
                      {Math.max(0, goalHours - weekHours)}
                    </Text>
                    <Text style={styles.ringStatLabel}>Remaining</Text>
                  </View>
                  <View style={styles.ringStat}>
                    <Text style={styles.ringStatValue}>{goalHours}</Text>
                    <Text style={styles.ringStatLabel}>Goal</Text>
                  </View>
                </View>
              </View>

              {weekHours >= goalHours && (
                <View style={styles.goalBanner}>
                  <Ionicons name="trophy" size={16} color={Colors.success} />
                  <Text style={styles.goalBannerText}>Weekly goal reached!</Text>
                </View>
              )}
            </>
          ) : (
            <TouchableOpacity
              style={styles.setGoalRow}
              onPress={() => navigation.navigate('Goal')}
            >
              <Ionicons name="flag-outline" size={22} color={Colors.accent} />
              <Text style={styles.setGoalText}>Set your weekly goal</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
            </TouchableOpacity>
          )}
        </View>

        {/* This Week Log */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week</Text>
          {weekLogs.map(({ date, log }) => (
            <TouchableOpacity
              key={date}
              style={[styles.dayRow, date === today && styles.dayRowToday]}
              onPress={() => navigation.navigate('Log', { date })}
            >
              <View style={styles.dayLeft}>
                <Text style={[styles.dayName, date === today && styles.dayNameToday]}>
                  {displayDate(date)}
                </Text>
                {log?.note ? (
                  <Text style={styles.dayNote} numberOfLines={1}>
                    {log.note}
                  </Text>
                ) : null}
              </View>
              {log ? (
                <View style={styles.hoursChip}>
                  <Text style={styles.hoursChipText}>{log.hours}h</Text>
                </View>
              ) : (
                <Text style={styles.noLogDash}>—</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {!todayLogged && (
          <TouchableOpacity
            style={styles.quickLogBtn}
            onPress={() => navigation.navigate('Log', { date: today })}
          >
            <Ionicons name="add-circle" size={20} color={Colors.textPrimary} />
            <Text style={styles.quickLogText}>Log Today's Hours</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
  },
  greeting: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary },
  date: { fontSize: 14, color: Colors.textTertiary, marginTop: 2 },
  card: {
    backgroundColor: Colors.bgSecondary,
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.bgTertiary,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 16,
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  ringStats: { flex: 1, gap: 14 },
  ringStat: {},
  ringStatValue: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  ringStatLabel: { fontSize: 12, color: Colors.textTertiary, marginTop: 1 },
  goalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.bgTertiary,
  },
  goalBannerText: { color: Colors.success, fontWeight: '600', fontSize: 14 },
  setGoalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  setGoalText: { flex: 1, color: Colors.accentLight, fontSize: 15, fontWeight: '500' },
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgSecondary,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.bgTertiary,
  },
  dayRowToday: { borderColor: Colors.accent },
  dayLeft: { flex: 1 },
  dayName: { fontSize: 15, fontWeight: '500', color: Colors.textSecondary },
  dayNameToday: { color: Colors.accentLight, fontWeight: '600' },
  dayNote: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  hoursChip: {
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  hoursChipText: { color: Colors.accentLight, fontWeight: '700', fontSize: 13 },
  noLogDash: { color: Colors.textMuted, fontSize: 18, fontWeight: '300' },
  quickLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
  },
  quickLogText: { color: Colors.textPrimary, fontSize: 16, fontWeight: '700' },
});
