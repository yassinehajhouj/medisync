// Shared design tokens for MediSync. Pure RN values (no external UI deps).
// Import these everywhere instead of hard-coding hex/spacing so the app
// stays visually consistent.
import { AppointmentStatus } from './types';

export const colors = {
  // Brand
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  primaryDarker: '#1e3a8a',
  primarySoft: '#eff6ff',
  primaryTint: '#dbeafe',
  accent: '#0ea5e9',

  // Surfaces
  bg: '#eef2fb',
  surface: '#ffffff',
  surfaceAlt: '#f8fafc',
  border: '#e8edf5',

  // Text
  text: '#0f172a',
  textMuted: '#475569',
  textFaint: '#94a3b8',
  white: '#ffffff',

  // Status
  success: '#10b981',
  successSoft: '#ecfdf5',
  warning: '#f59e0b',
  danger: '#ef4444',
  dangerSoft: '#fee2e2',
  slate: '#94a3b8',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };

export const shadow = {
  sm: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  primary: {
    shadowColor: '#2563eb',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
};

// Status badge metadata (color + human label + small glyph).
export const statusMeta: Record<AppointmentStatus, { color: string; label: string; icon: string }> = {
  REQUESTED: { color: colors.warning, label: 'Pending', icon: '⏳' },
  CONFIRMED: { color: colors.success, label: 'Confirmed', icon: '✓' },
  CANCELLED: { color: colors.danger, label: 'Cancelled', icon: '✕' },
  COMPLETED: { color: colors.primary, label: 'Completed', icon: '★' },
  NO_SHOW: { color: colors.slate, label: 'No show', icon: '—' },
};

export const statusColor = (s: AppointmentStatus) => (statusMeta[s] ?? statusMeta.NO_SHOW).color;
