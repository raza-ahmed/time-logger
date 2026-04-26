export const Colors = {
  // Backgrounds
  bgPrimary:   '#141414',
  bgSecondary: '#222222',
  bgTertiary:  '#313131',

  // Accent (green)
  accent:      '#00AB38',
  accentDim:   '#0D3D22',
  accentLight: '#4ADE80',

  // Semantic
  success: '#10B981',
  warning: '#F59E0B',
  danger:  '#EF4444',

  // Text
  textPrimary:   '#FFFFFF',
  textSecondary: '#F1F1F1',
  textTertiary:  '#ADADAD',
  textMuted:     '#707070',

  // Misc UI
  tabInactive: '#4B5563',
  navIcon:     '#94A3B8',

  // Chart rgba helpers
  accentRgba:        (opacity: number) => `rgba(31, 213, 90, ${opacity})`,
  textTertiaryRgba:  (opacity: number) => `rgba(173, 173, 173, ${opacity})`,
};
