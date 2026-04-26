import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect, useRoute, RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

import { getLogs, upsertLog, deleteLog } from '../utils/storage';
import { getLast7Days, displayDate, todayStr } from '../utils/dateUtils';
import { TimeLog, RootTabParamList } from '../types';

const HOUR_PRESETS = [0.5, 1, 1.5, 2, 3, 5];

function clampHours(h: number): number {
  return Math.max(0.5, Math.min(24, Math.round(h * 2) / 2));
}

export default function LogScreen() {
  const route = useRoute<RouteProp<RootTabParamList, 'Log'>>();
  const [allLogs, setAllLogs] = useState<TimeLog[]>([]);
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [hours, setHours] = useState(1);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const weekDates = getLast7Days();

  const syncToDate = useCallback((date: string, logs: TimeLog[]) => {
    const existing = logs.find((l) => l.date === date);
    if (existing) {
      setHours(existing.hours);
      setNote(existing.note ?? '');
    } else {
      setHours(1);
      setNote('');
    }
  }, []);

  const loadLogs = useCallback(async (): Promise<TimeLog[]> => {
    const logs = await getLogs();
    setAllLogs(logs);
    return logs;
  }, []);

  useFocusEffect(
    useCallback(() => {
      const paramDate = route.params?.date ?? todayStr();
      setSelectedDate(paramDate);
      loadLogs().then((logs) => syncToDate(paramDate, logs));
    }, [route.params, loadLogs, syncToDate])
  );

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    syncToDate(date, allLogs);
  };

  const adjustHours = (delta: number) => {
    setHours((h) => clampHours(h + delta));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const log: TimeLog = {
        id: `${selectedDate}_${Date.now()}`,
        date: selectedDate,
        hours,
        note: note.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      await upsertLog(log);
      const updated = await loadLogs();
      syncToDate(selectedDate, updated);
      Alert.alert('Saved', `${hours}h logged for ${displayDate(selectedDate)}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    const existing = allLogs.find((l) => l.date === selectedDate);
    if (!existing) return;
    Alert.alert(
      'Delete Log',
      `Remove ${existing.hours}h entry for ${displayDate(selectedDate)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteLog(existing.id);
            const updated = await loadLogs();
            syncToDate(selectedDate, updated);
          },
        },
      ]
    );
  };

  const currentLog = allLogs.find((l) => l.date === selectedDate);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Log Hours</Text>
          </View>

          {/* Date Selector */}
          <View style={styles.dateRow}>
            {weekDates.map((date) => {
              const active = date === selectedDate;
              const hasLog = allLogs.some((l) => l.date === date);
              const isToday = date === todayStr();
              return (
                <TouchableOpacity
                  key={date}
                  style={[styles.dateChip, active && styles.dateChipActive, isToday && styles.dateChipToday]}
                  onPress={() => handleDateSelect(date)}
                >
                  <Text style={[styles.chipDay, active && styles.chipDayActive, isToday && styles.chipDayToday]}>
                    {isToday ? 'TODAY' : format(new Date(date + 'T00:00:00'), 'EEE')}
                  </Text>
                  <Text style={[styles.chipNum, active && styles.chipNumActive]}>
                    {format(new Date(date + 'T00:00:00'), 'd')}
                  </Text>
                  {hasLog && <View style={[styles.dot, active && styles.dotActive]} />}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Hours Picker */}
          <View style={styles.card}>
            <Text style={styles.cardDateLabel}>
              {displayDate(selectedDate)}
              {currentLog ? (
                <Text style={styles.loggedBadge}>  ✓ Logged</Text>
              ) : null}
            </Text>

            <View style={styles.hoursRow}>
              <TouchableOpacity style={styles.adjBtn} onPress={() => adjustHours(-0.5)}>
                <Ionicons name="remove" size={26} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.hoursCenter}>
                <Text style={styles.hoursNum}>{hours}</Text>
                <Text style={styles.hoursUnit}>hours</Text>
              </View>

              <TouchableOpacity style={styles.adjBtn} onPress={() => adjustHours(0.5)}>
                <Ionicons name="add" size={26} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <View style={styles.presets}>
              {HOUR_PRESETS.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[styles.preset, hours === h && styles.presetActive]}
                  onPress={() => setHours(h)}
                >
                  <Text style={[styles.presetText, hours === h && styles.presetTextActive]}>
                    {h}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Note */}
          <View style={styles.noteCard}>
            <Text style={styles.noteLabel}>Note (optional)</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="What did you work on?"
              placeholderTextColor="#707070"
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>
              {currentLog ? 'Update Log' : 'Save Log'}
            </Text>
          </TouchableOpacity>

          {currentLog && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={15} color="#EF4444" />
              <Text style={styles.deleteBtnText}>Delete this log</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#141414' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  dateRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 5,
  },
  dateChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#222222',
    borderWidth: 1,
    borderColor: '#313131',
  },
  dateChipActive: { backgroundColor: '#0D3D22', borderColor: '#1FD55A' },
  dateChipToday: { borderColor: '#4ADE80' },
  chipDay: { fontSize: 9, color: '#ADADAD', fontWeight: '700', letterSpacing: 0.3 },
  chipDayActive: { color: '#4ADE80' },
  chipDayToday: { color: '#4ADE80' },
  chipNum: { fontSize: 17, fontWeight: '700', color: '#ADADAD', marginTop: 2 },
  chipNumActive: { color: '#FFFFFF' },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#707070',
    marginTop: 4,
  },
  dotActive: { backgroundColor: '#1FD55A' },
  card: {
    backgroundColor: '#222222',
    borderRadius: 20,
    marginHorizontal: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#313131',
    alignItems: 'center',
  },
  cardDateLabel: { fontSize: 14, color: '#ADADAD', marginBottom: 20 },
  loggedBadge: { color: '#10B981', fontWeight: '600' },
  hoursRow: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  adjBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#313131',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hoursCenter: { alignItems: 'center', minWidth: 100 },
  hoursNum: {
    fontSize: 64,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 70,
  },
  hoursUnit: { fontSize: 14, color: '#ADADAD' },
  presets: { flexDirection: 'row', gap: 8, marginTop: 20 },
  preset: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#313131',
    borderWidth: 1,
    borderColor: '#313131',
  },
  presetActive: { backgroundColor: '#0D3D22', borderColor: '#1FD55A' },
  presetText: { color: '#ADADAD', fontSize: 13, fontWeight: '600' },
  presetTextActive: { color: '#4ADE80' },
  noteCard: {
    backgroundColor: '#222222',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#313131',
  },
  noteLabel: { fontSize: 12, color: '#ADADAD', marginBottom: 8, fontWeight: '600' },
  noteInput: { color: '#FFFFFF', fontSize: 15, minHeight: 64 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1FD55A',
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 14,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    padding: 12,
  },
  deleteBtnText: { color: '#EF4444', fontSize: 14 },
});
