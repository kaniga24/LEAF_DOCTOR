import { useState } from 'react';
import type { DiseaseCategory } from '../types';

interface LeafSpecimenVisualProps {
  imageUrl?: string | null;
  alt: string;
  category: DiseaseCategory | string;
  className?: string;
}

const CATEGORY_MOTIFS: Record<string, { bg: string; accent: string; stroke: string; pattern: string }> = {
  'Fungal diseases': { bg: '#EDF1EB', accent: '#52785B', stroke: '#2F5239', pattern: 'fungal' },
  'Bacterial diseases': { bg: '#F2EFE8', accent: '#8F7A4A', stroke: '#4A432F', pattern: 'bacterial' },
  'Viral diseases': { bg: '#ECEFE9', accent: '#6B8269', stroke: '#2F4633', pattern: 'viral' },
  'Pest damage': { bg: '#F3EFEA', accent: '#9B6B4F', stroke: '#523C2F', pattern: 'pest' },
  'Nutrient deficiencies': { bg: '#F4F1E6', accent: '#B89238', stroke: '#5B4D24', pattern: 'nutrient' },
  'Environmental stress': { bg: '#EFEFEB', accent: '#7D877D', stroke: '#3F4740', pattern: 'stress' },
};

export function LeafSpecimenVisual({
  imageUrl,
  alt,
  category,
  className = 'w-full h-full',
}: LeafSpecimenVisualProps) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }

  const motif = CATEGORY_MOTIFS[category] || CATEGORY_MOTIFS['Fungal diseases'];

  return (
    <div
      className={`${className} flex items-center justify-center relative overflow-hidden`}
      style={{ backgroundColor: motif.bg }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 240 160"
        fill="none"
        className="w-4/5 h-4/5 opacity-90"
        aria-hidden="true"
      >
        {/* Fine botanical grid reference lines */}
        <line x1="20" y1="80" x2="220" y2="80" stroke={motif.stroke} strokeOpacity="0.1" strokeDasharray="3 4" />
        <line x1="120" y1="16" x2="120" y2="144" stroke={motif.stroke} strokeOpacity="0.1" strokeDasharray="3 4" />

        {/* Scientific leaf blade outline */}
        <path
          d="M120 22 C164 42, 184 82, 162 118 C148 138, 128 140, 120 140 C112 140, 92 138, 78 118 C56 82, 76 42, 120 22 Z"
          fill="#FFFFFF"
          fillOpacity="0.55"
          stroke={motif.stroke}
          strokeWidth="1.4"
        />
        {/* Midrib & lateral venation */}
        <path d="M120 26 L120 148" stroke={motif.stroke} strokeWidth="1.2" strokeOpacity="0.7" />
        <path d="M120 52 Q138 48 150 60" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M120 52 Q102 48 90 60" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M120 76 Q142 71 158 84" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M120 76 Q98 71 82 84" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M120 100 Q140 96 152 108" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M120 100 Q100 96 88 108" stroke={motif.stroke} strokeWidth="0.9" strokeOpacity="0.45" />

        {/* Pathology diagnostic pattern specific to category */}
        {motif.pattern === 'fungal' && (
          <g fill={motif.accent} fillOpacity="0.32" stroke={motif.stroke} strokeWidth="0.8">
            <circle cx="138" cy="70" r="9" />
            <circle cx="138" cy="70" r="4" fillOpacity="0.5" />
            <circle cx="101" cy="94" r="7" />
            <circle cx="144" cy="108" r="5" />
          </g>
        )}
        {motif.pattern === 'bacterial' && (
          <g fill={motif.accent} fillOpacity="0.45">
            <circle cx="100" cy="68" r="3" />
            <circle cx="108" cy="78" r="2.2" />
            <circle cx="140" cy="86" r="3.2" />
            <circle cx="132" cy="60" r="2.5" />
            <circle cx="96" cy="104" r="2.6" />
          </g>
        )}
        {motif.pattern === 'viral' && (
          <g fill={motif.accent} fillOpacity="0.28">
            <path d="M96 64 Q108 58 112 72 Q100 80 96 64 Z" />
            <path d="M128 74 Q145 68 148 88 Q132 94 128 74 Z" />
            <path d="M94 96 Q112 90 110 112 Q92 114 94 96 Z" />
          </g>
        )}
        {motif.pattern === 'pest' && (
          <path
            d="M98 70 C110 62, 114 82, 102 90 C92 98, 108 110, 115 102"
            stroke={motif.accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        )}
        {motif.pattern === 'nutrient' && (
          <path
            d="M120 22 C164 42, 184 82, 162 118 C154 128, 146 134, 140 137 C150 112, 152 72, 120 22 Z"
            fill={motif.accent}
            fillOpacity="0.28"
          />
        )}
        {motif.pattern === 'stress' && (
          <path
            d="M158 76 C168 92, 166 108, 155 122"
            stroke={motif.accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
        )}
      </svg>
    </div>
  );
}
