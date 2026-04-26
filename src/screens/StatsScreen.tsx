import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { addMonths, subMonths, addYears, subYears, format } from 'date-fns';

import { getLogs } from '../utils/storage';
import {
  getMonthlyWeekBuckets,
  getYearMonthBuckets,
  sumLogsInInterval,
} from '../utils/dateUtils';
import { TimeLog } from '../types';
import StatCard from '../components/StatCard';

const SCREEN_W = Dimensions.get('window').width;
type ViewMode = 'monthly' | 'yearly';

const CHART_CONFIG = {
  backgroundColor: '#222222',
  backgroundGradientFrom: '#222222',
  backgroundGradientTo: '#222222',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(31, 213, 90, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(173, 173, 173, ${opacity})`,
  barPercentage: 0.55,
  propsForBackgroundLines: {
    strokeDasharray: '',
    stroke: '#313131',
    strokeWidth: 1,
  },
};

export default function StatsScreen() {
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('monthly');
  const [currentDate, setCurrentDate] = useState(new Date());

  useFocusEffect(
    useCallback(() => {
      getLogs().then(setLogs);
    }, [])
  );

  const navigate = (dir: -1 | 1) => {
    setCurrentDate((d) =>
      viewMode === 'monthly'
        ? dir === 1 ? addMonths(d, 1) : subMonths(d, 1)
        : dir === 1 ? addYears(d, 1) : subYears(d, 1)
    );
  };

  const buckets =
    viewMode === 'monthly'
      ? getMonthlyWeekBuckets(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1
        )
      : getYearMonthBuckets(currentDate.getFullYear());

  const data = buckets.map((b) =>
    Math.max(0, sumLogsInInterval(logs, b.start, b.end))
  );
  const labels = buckets.map((b) => b.label);
  const totalHours = data.reduce((a, b) => a + b, 0);
  const nonZero = data.filter((h) => h > 0);
  const avgHours = nonZero.length > 0 ? Math.round(totalHours / nonZero.length) : 0;
  const maxHours = data.length > 0 ? Math.max(...data) : 0;
  const bestIdx = data.indexOf(maxHours);

  const periodLabel =
    viewMode === 'monthly'
      ? format(currentDate, 'MMMM yyyy')
      : format(currentDate, 'yyyy');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Statistics</Text>
        </View>

        {/* Toggle */}
        <View style={styles.toggle}>
          {(['monthly', 'yearly'] as ViewMode[]).map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[styles.toggleBtn, viewMode === mode && styles.toggleBtnActive]}
              onPress={() => {
                setViewMode(mode);
                setCurrentDate(new Date());
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  viewMode === mode && styles.toggleTextActive,
                ]}
              >
                {mode === 'monthly' ? 'Monthly' : 'Yearly'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Period Navigator */}
        <View style={styles.periodNav}>
          <TouchableOpacity style={styles.navBtn} onPress={() => navigate(-1)}>
            <Ionicons name="chevron-back" size={18} color="#94A3B8" />
          </TouchableOpacity>
          <Text style={styles.periodLabel}>{periodLabel}</Text>
          <TouchableOpacity style={styles.navBtn} onPress={() => navigate(1)}>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Chart */}
        <View style={styles.chartCard}>
          {totalHours > 0 ? (
            <BarChart
              data={{ labels, datasets: [{ data }] }}
              width={SCREEN_W - 48}
              height={200}
              chartConfig={CHART_CONFIG}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix="h"
              fromZero
              showValuesOnTopOfBars={false}
            />
          ) : (
            <View style={styles.emptyChart}>
              <Ionicons name="bar-chart-outline" size={44} color="#313131" />
              <Text style={styles.emptyText}>No data for this period</Text>
            </View>
          )}
        </View>

        {/* Summary */}
        <View style={styles.statsRow}>
          <StatCard label="Total" value={`${totalHours}h`} color="#1FD55A" />
          <StatCard
            label={viewMode === 'monthly' ? 'Avg/Week' : 'Avg/Month'}
            value={`${avgHours}h`}
            color="#10B981"
          />
          <StatCard
            label="Best"
            value={maxHours > 0 ? `${maxHours}h` : '—'}
            subtitle={maxHours > 0 ? labels[bestIdx] : undefined}
            color="#F59E0B"
          />
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#141414' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  toggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#222222',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#313131',
  },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  toggleBtnActive: { backgroundColor: '#1FD55A' },
  toggleText: { color: '#ADADAD', fontWeight: '600', fontSize: 14 },
  toggleTextActive: { color: '#FFFFFF' },
  periodNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 16,
  },
  navBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#222222',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#313131',
  },
  periodLabel: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  chartCard: {
    backgroundColor: '#222222',
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#313131',
    overflow: 'hidden',
  },
  chart: { borderRadius: 12, marginLeft: -10 },
  emptyChart: { height: 200, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { color: '#707070', fontSize: 14 },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
});
