import React from 'react';

export type LandingVersion = 'v1' | 'v2' | 'v3' | 'v4' | 'v5';

interface VersionSwitcherProps {
  version: LandingVersion;
  onChange: (next: LandingVersion) => void;
  className?: string;
}

const VERSIONS: { id: LandingVersion; label: string }[] = [
  { id: 'v1', label: 'V1 · Dawn' },
  { id: 'v2', label: 'V2 · Ridge' },
  { id: 'v3', label: 'V3 · Strategy Lab' },
  { id: 'v4', label: 'V4 · Cyber Nexus' },
  { id: 'v5', label: 'V5 · Arcade' },
];

export const VersionSwitcher: React.FC<VersionSwitcherProps> = ({
  version,
  onChange,
  className = '',
}) => {
  const containerStyles =
    version === 'v4'
      ? 'border-[#3D8990]/30 bg-[#0B1821]/85'
      : version === 'v3'
        ? 'border-slate-400/20 bg-[#0E1B33]/85'
        : version === 'v2'
          ? 'border-slate-300/15 bg-[#0F131B]/85'
          : 'border-white/15 bg-[#0B1428]/80';

  return (
    <div
      role="tablist"
      aria-label="Landing edition switcher"
      className={`inline-flex flex-wrap items-center rounded-lg border p-1 backdrop-blur-md transition-colors ${containerStyles} ${className}`}
    >
      {VERSIONS.map((item) => {
        const isSelected = version === item.id;
        let activeClass = 'text-[#C9D2E6]/75 hover:text-white';
        if (isSelected) {
          if (item.id === 'v5') {
            activeClass = 'bg-gradient-to-r from-[#F2B544] to-[#E8795B] text-[#050A18] font-bold shadow-sm';
          } else if (item.id === 'v4') {
            activeClass = 'bg-gradient-to-r from-[#E9B96C] to-[#3D8990] text-[#0B1821] font-bold shadow-sm';
          } else if (item.id === 'v3') {
            activeClass = 'bg-[#34D399] text-[#060E1F] font-bold shadow-sm';
          } else if (item.id === 'v2') {
            activeClass = 'bg-[#D6B47B] text-[#090C11] font-bold shadow-sm';
          } else {
            activeClass = 'bg-gradient-to-r from-[#FFD88A] to-[#D9A441] text-[#050A18] font-bold shadow-sm';
          }
        }

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(item.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399] ${activeClass}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};
