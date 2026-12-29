import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { SEVERITY_META } from '../utils/format';
import type { SeverityLevel } from '../types';

export function SeverityLabel({
  severity,
  compact = false,
}: {
  severity: SeverityLevel | string;
  compact?: boolean;
}) {
  const key = (
    severity in SEVERITY_META ? severity : 'Uncertain'
  ) as SeverityLevel;
  const meta = SEVERITY_META[key];

  const Icon =
    key === 'Healthy'
      ? CheckCircle2
      : key === 'Mild'
        ? AlertCircle
        : key === 'Moderate'
          ? AlertTriangle
          : key === 'Severe'
            ? AlertTriangle
            : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
        compact ? 'text-xs' : 'text-sm'
      } ${meta.textClass}`}
    >
      <Icon size={compact ? 13 : 15} strokeWidth={2} className="shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
