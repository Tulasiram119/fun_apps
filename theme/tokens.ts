export const baseColors = {
  black: '#000000',
  white: '#FFFFFF',

  // Neutrals — cool-tinted grays for depth
  gray50:  '#FAFAFA',
  gray100: '#F4F4F5',
  gray200: '#E4E4E7',
  gray300: '#D1D1D6',
  gray400: '#A1A1AA',
  gray500: '#71717A',
  gray600: '#52525B',
  gray700: '#3F3F46',
  gray800: '#27272A',
  gray850: '#1C1C1F',
  gray900: '#18181B',
  gray950: '#09090B',

  // Accent — indigo for interactive elements
  accent:        '#6366F1',
  accentLight:   '#818CF8',
  accentDark:    '#4F46E5',
  accentMuted:   '#EEF2FF',
  accentMutedDk: '#1E1B4B',

  // Amber — Quote of the Day hero
  amber400: '#FBBF24',
  amber500: '#F59E0B',
  amber600: '#D97706',
  amber900: '#78350F',
  amber950: '#451A03',
  amberMuted:   '#FFFBEB',
  amberMutedDk: '#1C1400',

  // Rose — destructive / delete
  rose400: '#FB7185',
  rose500: '#F43F5E',
  rose600: '#E11D48',
  rose50:  '#FFF1F2',
  roseMutedDk: '#1F0A0F',

  // Emerald — edit / confirm
  emerald400: '#34D399',
  emerald500: '#10B981',
  emerald50:  '#ECFDF5',
  emeraldMutedDk: '#052E1C',
};

export const lightThemeColors = {
  background:        baseColors.white,
  backgroundAlt:     baseColors.gray50,
  text:              baseColors.gray950,
  textSecondary:     baseColors.gray500,
  textTertiary:      baseColors.gray400,
  primary:           baseColors.gray950,
  primaryForeground: baseColors.white,
  border:            baseColors.gray200,
  borderSubtle:      baseColors.gray100,
  surface:           baseColors.white,
  surfaceRaised:     baseColors.gray50,
  surfaceHighlight:  baseColors.gray100,
  accent:            baseColors.accent,
  accentForeground:  baseColors.white,
  accentSurface:     baseColors.accentMuted,
  error:             '#EF4444',
  success:           '#22C55E',
  warning:           '#F59E0B',
  overlay:           'rgba(0,0,0,0.04)',
  shadow:            'rgba(0,0,0,0.08)',

  // ── Quotes app semantic tokens ───────────────────────────────────────────
  /** QOTD hero card background */
  qotdBg:           baseColors.amber950,
  /** Text/icons on the QOTD hero */
  qotdFg:           baseColors.amber400,
  /** Subtle foreground for label / author on QOTD */
  qotdFgMuted:      baseColors.amber500,
  /** Inverted tag pill background on QOTD */
  qotdTagBg:        baseColors.amber900,
  /** Inverted tag pill text on QOTD */
  qotdTagFg:        baseColors.amber400,

  /** Edit button background */
  editBg:           baseColors.emerald50,
  /** Edit icon colour */
  editFg:           baseColors.emerald500,

  /** Delete button background */
  deleteBg:         baseColors.rose50,
  /** Delete icon colour */
  deleteFg:         baseColors.rose500,

  /** FAB / primary action background */
  fabBg:            baseColors.accent,
  /** FAB / primary action foreground */
  fabFg:            baseColors.white,

  /** Decorative quote-mark colour in list cards */
  quoteMark:        baseColors.accent,

  /** Modal backdrop */
  backdrop:         'rgba(0,0,0,0.50)',

  /** QOTD accent border on list card */
  qotdCardBorder:   baseColors.amber500,
};

export const darkThemeColors = {
  background:        baseColors.gray950,
  backgroundAlt:     baseColors.gray900,
  text:              baseColors.gray50,
  textSecondary:     baseColors.gray400,
  textTertiary:      baseColors.gray600,
  primary:           baseColors.gray50,
  primaryForeground: baseColors.gray950,
  border:            baseColors.gray800,
  borderSubtle:      baseColors.gray850,
  surface:           baseColors.gray900,
  surfaceRaised:     baseColors.gray800,
  surfaceHighlight:  baseColors.gray800,
  accent:            baseColors.accentLight,
  accentForeground:  baseColors.gray950,
  accentSurface:     baseColors.accentMutedDk,
  error:             '#F87171',
  success:           '#4ADE80',
  warning:           '#FCD34D',
  overlay:           'rgba(255,255,255,0.04)',
  shadow:            'rgba(0,0,0,0.4)',

  // ── Quotes app semantic tokens ───────────────────────────────────────────
  qotdBg:           baseColors.amber950,
  qotdFg:           baseColors.amber400,
  qotdFgMuted:      baseColors.amber600,
  qotdTagBg:        baseColors.amber900,
  qotdTagFg:        baseColors.amber400,

  editBg:           baseColors.emeraldMutedDk,
  editFg:           baseColors.emerald400,

  deleteBg:         baseColors.roseMutedDk,
  deleteFg:         baseColors.rose400,

  fabBg:            baseColors.accentLight,
  fabFg:            baseColors.gray950,

  quoteMark:        baseColors.accentLight,

  backdrop:         'rgba(0,0,0,0.65)',

  qotdCardBorder:   baseColors.amber600,
};

export const spacing = {
  xxs: 2,
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
  xxxl: 64,
};

export const typography = {
  sizes: {
    xxs: 10,
    xs:  12,
    sm:  14,
    md:  16,
    lg:  20,
    xl:  24,
    xxl: 30,
    xxxl: 40,
    display: 56,
  },
  weights: {
    regular:  '400',
    medium:   '500',
    semibold: '600',
    bold:     '700',
    extrabold:'800',
  } as const,
  lineHeights: {
    tight:  1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  letterSpacing: {
    tight:  -0.5,
    normal:  0,
    wide:    0.5,
    wider:   1,
    widest:  2,
  },
};

export const radius = {
  xs:   2,
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  xxl:  28,
  full: 9999,
};

export const shadows = {
  none: {
    shadowColor:   'transparent',
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius:  0,
    elevation:     0,
  },
  sm: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius:  3,
    elevation:     2,
  },
  md: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius:  12,
    elevation:     4,
  },
  lg: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius:  24,
    elevation:     8,
  },
};

export const tokens = {
  spacing,
  typography,
  radius,
  shadows,
};
