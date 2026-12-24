import React from 'react';
import { AarohanLogo } from './AarohanLogo';
import { LandingVersion, VersionSwitcher } from './VersionSwitcher';

interface FooterProps {
  version?: LandingVersion;
  onChangeVersion?: (next: LandingVersion) => void;
}

export const Footer: React.FC<FooterProps> = ({
  version = 'v1',
  onChangeVersion,
}) => {
  const isV5 = version === 'v5';
  const isV4 = version === 'v4';
  const isV3 = version === 'v3';
  const isV2 = version === 'v2';
  const accentText = isV5
    ? 'text-[#F2B544]'
    : isV4
      ? 'text-[#E9B96C]'
      : isV3
        ? 'text-[#34D399]'
        : isV2
          ? 'text-[#D6B47B]'
          : 'text-[#F2B544]';
  const hoverAccent = isV5
    ? 'hover:text-[#F2B544]'
    : isV4
      ? 'hover:text-[#E9B96C]'
      : isV3
        ? 'hover:text-[#34D399]'
        : isV2
          ? 'hover:text-[#D6B47B]'
          : 'hover:text-[#F2B544]';

  return (
    <footer
      className={`relative z-10 border-t px-5 py-9 text-sm md:px-12 ${
        isV4
          ? 'border-[#3D8990]/25 bg-gradient-to-b from-transparent to-[#0B1821]/95 text-[#A8BCC9]'
          : isV3
            ? 'border-slate-400/15 bg-gradient-to-b from-transparent to-[#060E1F]/92 text-slate-300/80'
            : isV2
              ? 'border-slate-300/12 bg-gradient-to-b from-transparent to-[#090C11]/90 text-slate-300/75'
              : 'border-white/10 bg-gradient-to-b from-transparent to-[#050A18]/85 text-[#C9D2E6]/75'
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AarohanLogo className="h-8 w-8 rounded-lg" />
          <span>
            © 2026 MultipliersKraft ·{' '}
            <em className={`font-serif italic ${accentText}`}>
              Delivering Impact.
            </em>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {onChangeVersion && (
            <VersionSwitcher version={version} onChange={onChangeVersion} />
          )}
          <div className="flex items-center gap-4">
            <a
              href="https://www.multiplierskraft.com"
              target="_blank"
              rel="noreferrer"
              className={`transition-colors ${hoverAccent}`}
            >
              Consulting
            </a>
            <span aria-hidden="true">·</span>
            <a href="#hero" className={`transition-colors ${hoverAccent}`}>
              AAROHAN
            </a>
            <span aria-hidden="true">·</span>
            <a href="#summit" className={`transition-colors ${hoverAccent}`}>
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
