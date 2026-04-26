import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

import { getGoal, saveGoal } from '../utils/storage';
import { WeeklyGoal } from '../types';

const PRESETS = [20, 35, 50, 80];

export default function GoalScreen() {
  const [goal, setGoal] = useState<WeeklyGoal | null>(null);
  const [targetHours, setTargetHours] = useState(20);

  useFocusEffect(
    useCallback(() => {
      getGoal().then((g) => {
        if (g) {
          setGoal(g);
          setTargetHours(g.hours);
        }
      });
    }, [])
  );

  const adjust = (delta: number) => {
    setTargetHours((h) => Math.max(1, Math.min(100, h + delta)));
  };

  const handleSave = async () => {
    const newGoal: WeeklyGoal = {
      hours: targetHours,
      updatedAt: new Date().toISOString(),
    };
    await saveGoal(newGoal);
    setGoal(newGoal);
    Alert.alert('Goal Set', `Your weekly goal is ${targetHours} hours.`);
  };

  const isChanged = !goal || goal.hours !== targetHours;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Weekly Goal</Text>
          <Text style={styles.subtitle}>Set your target work hours per week</Text>
        </View>

        {/* Current Goal */}
        {goal && (
          <View style={styles.currentCard}>
            <View style={styles.currentIcon}>
              <Ionicons name="flag" size={20} color="#1FD55A" />
            </View>
            <View>
              <Text style={styles.currentLabel}>Current Goal</Text>
              <Text style={styles.currentValue}>{goal.hours} hrs / week</Text>
              <Text style={styles.currentDate}>
                Set {format(new Date(goal.updatedAt), 'MMM d, yyyy')}
              </Text>
            </View>
          </View>
        )}

        {/* Picker */}
        <View style={styles.pickerCard}>
          <Text style={styles.pickerLabel}>{goal ? 'Update Goal' : 'Set Your Goal'}</Text>

          <View style={styles.pickerRow}>
            <TouchableOpacity style={styles.adjBtn} onPress={() => adjust(-1)}>
              <Text style={styles.adjBtnText}>−1</Text>
            </TouchableOpacity>

            <View style={styles.numberBox}>
              <Text style={styles.numberValue}>{targetHours}</Text>
              <Text style={styles.numberUnit}>hrs / week</Text>
            </View>

            <TouchableOpacity style={styles.adjBtn} onPress={() => adjust(1)}>
              <Text style={styles.adjBtnText}>+1</Text>
            </TouchableOpacity>
          </View>

          {/* Fine tune */}
          <View style={styles.fineTune}>
            <TouchableOpacity style={styles.fineTuneBtn} onPress={() => adjust(-5)}>
              <Text style={styles.fineTuneText}>−5</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.fineTuneBtn} onPress={() => adjust(5)}>
              <Text style={styles.fineTuneText}>+5</Text>
            </TouchableOpacity>
          </View>

          {/* Presets */}
          <View style={styles.presetsRow}>
            {PRESETS.map((h) => (
              <TouchableOpacity
                key={h}
                style={[styles.preset, targetHours === h && styles.presetActive]}
                onPress={() => setTargetHours(h)}
              >
                <Text
                  style={[
                    styles.presetText,
                    targetHours === h && styles.presetTextActive,
                  ]}
                >
                  {h}h
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={18} color="#707070" />
          <Text style={styles.infoText}>
            Progress tracks Monday through Sunday and resets automatically each week.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !isChanged && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={!isChanged}
        >
          <Ionicons name={goal ? 'refresh' : 'checkmark-circle'} size={20} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>{goal ? 'Update Goal' : 'Set Goal'}</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#141414' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  title: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  subtitle: { fontSize: 14, color: '#ADADAD', marginTop: 4 },
  currentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#222222',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#0D3D22',
  },
  currentIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0D3D22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentLabel: { fontSize: 11, color: '#ADADAD', fontWeight: '600', letterSpacing: 0.5 },
  currentValue: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginTop: 2 },
  currentDate: { fontSize: 12, color: '#707070', marginTop: 2 },
  pickerCard: {
    backgroundColor: '#222222',
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#313131',
    alignItems: 'center',
  },
  pickerLabel: { fontSize: 13, color: '#ADADAD', fontWeight: '600', marginBottom: 20 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  adjBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#313131',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#313131',
  },
  adjBtnText: { color: '#ADADAD', fontSize: 16, fontWeight: '700' },
  numberBox: { alignItems: 'center', minWidth: 110 },
  numberValue: { fontSize: 64, fontWeight: '800', color: '#FFFFFF', lineHeight: 70 },
  numberUnit: { fontSize: 13, color: '#ADADAD' },
  fineTune: { flexDirection: 'row', gap: 8, marginTop: 16 },
  fineTuneBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#313131',
    borderWidth: 1,
    borderColor: '#313131',
  },
  fineTuneText: { color: '#ADADAD', fontSize: 13, fontWeight: '600' },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
    justifyContent: 'center',
  },
  preset: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#313131',
    borderWidth: 1,
    borderColor: '#313131',
  },
  presetActive: { backgroundColor: '#0D3D22', borderColor: '#1FD55A' },
  presetText: { color: '#ADADAD', fontSize: 14, fontWeight: '600' },
  presetTextActive: { color: '#4ADE80' },
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    backgroundColor: '#222222',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#313131',
  },
  infoText: { flex: 1, fontSize: 13, color: '#ADADAD', lineHeight: 19 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1FD55A',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
  },
  saveBtnDisabled: { opacity: 0.35 },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
