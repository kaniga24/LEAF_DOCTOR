export function BrandMark({ light = false }: { light?: boolean }) {
  const strokeColor = light ? '#EAF0E8' : '#174B35';
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M19 4C11.5 4 5.5 8.5 5 16.5C5 18 5.2 19.2 5.5 20C6.5 20 8.5 19.8 10 19.4C17 17.5 19.8 11.5 19 4Z"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 19.5C9.5 15.5 13.5 11.5 18.2 5.2"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-[17px] font-semibold tracking-tight whitespace-nowrap shrink-0 ${
          light ? 'text-white' : 'text-[#103A2B]'
        }`}
      >
        PlantCare AI
      </span>
    </span>
  );
}
