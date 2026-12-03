import { ThemeMode } from '../types';

export interface ThemeColors {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceSecondary: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  primary: string;
  primaryLight: string;
  primarySoftText: string;
  primaryText: string;
  webOuterBg: string;
  danger: string;
  dangerLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  tabBar: string;
}

export const LIGHT_THEME: ThemeColors = {
  mode: 'light',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceSecondary: '#EBF0F7',
  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  primary: '#2563EB',
  primaryLight: '#DBEAFE',
  primarySoftText: '#1D4ED8',
  primaryText: '#FFFFFF',
  webOuterBg: '#E9EEF6',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  priorityHigh: '#DC2626',
  priorityMedium: '#D97706',
  priorityLow: '#16A34A',
  tabBar: '#FFFFFF',
};

export const DARK_THEME: ThemeColors = {
  mode: 'dark',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceSecondary: '#334155',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  border: '#334155',
  primary: '#3B82F6',
  primaryLight: '#1E3A8A',
  primarySoftText: '#93C5FD',
  primaryText: '#FFFFFF',
  webOuterBg: '#090E1A',
  danger: '#EF4444',
  dangerLight: '#450A0A',
  success: '#22C55E',
  successLight: '#14532D',
  warning: '#F59E0B',
  warningLight: '#451A03',
  priorityHigh: '#F87171',
  priorityMedium: '#FBBF24',
  priorityLow: '#4ADE80',
  tabBar: '#1E293B',
};
