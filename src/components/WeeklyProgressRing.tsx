import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Colors } from '../theme/colors';

interface Props {
  current: number;
  goal: number;
  size?: number;
}

export default function WeeklyProgressRing({ current, goal, size = 160 }: Props) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = goal > 0 ? Math.min(current / goal, 1) : 0;
  const strokeDashoffset = circumference * (1 - progress);
  const percentage = Math.round(progress * 100);
  const trackColor = progress >= 1 ? Colors.success : Colors.accent;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors.bgTertiary}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {progress > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.textContainer]}>
        <Text style={[styles.percentage, progress >= 1 && styles.percentageDone]}>
          {percentage}%
        </Text>
        <Text style={styles.hours}>
          {current} / {goal}
        </Text>
        <Text style={styles.label}>hours</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentage: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  percentageDone: {
    color: Colors.success,
  },
  hours: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  label: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
