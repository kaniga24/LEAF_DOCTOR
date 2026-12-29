import type { DiseaseCategory, SeverityLevel } from '../types';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toYear2025(iso: string): Date {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return date;
  const adjusted = new Date(date.getTime());
  if (adjusted.getUTCMonth() === 1 && adjusted.getUTCDate() === 29) {
    adjusted.setUTCDate(28);
  }
  adjusted.setUTCFullYear(2025);
  return adjusted;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(toYear2025(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(toYear2025(iso));
  } catch {
    return iso;
  }
}

export function formatMonthLabel(ym: string): string {
  const parts = ym.split('-');
  if (parts.length !== 2) return ym;
  const date = new Date(2025, Number(parts[1]) - 1, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' }).format(date);
}

export const SEVERITY_META: Record<
  SeverityLevel,
  { textClass: string; chartColor: string; label: string }
> = {
  Healthy: {
    textClass: 'text-[#174B35]',
    chartColor: '#174B35',
    label: 'Healthy',
  },
  Mild: {
    textClass: 'text-[#52785B]',
    chartColor: '#52785B',
    label: 'Mild',
  },
  Moderate: {
    textClass: 'text-[#9F6F1D]',
    chartColor: '#D69B36',
    label: 'Moderate',
  },
  Severe: {
    textClass: 'text-[#A84338]',
    chartColor: '#C85D50',
    label: 'Severe',
  },
  Uncertain: {
    textClass: 'text-[#636E66]',
    chartColor: '#91A68D',
    label: 'Uncertain',
  },
};

export const DISEASE_CATEGORIES: DiseaseCategory[] = [
  'Fungal diseases',
  'Bacterial diseases',
  'Viral diseases',
  'Pest damage',
  'Nutrient deficiencies',
  'Environmental stress',
];
