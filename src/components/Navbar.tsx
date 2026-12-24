import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
const V1_NAV_LINKS = [
  { label: 'Simulator', href: '#sim' },
  { label: 'Outcomes', href: '#outcomes' },
  { label: 'Arcade Suite', href: '#worlds' },
  { label: 'Arcade USPs', href: '#debrief-flow' },
  { label: 'FAQ', href: '#faq' },
];

interface NavbarProps {
  scrollProgress: number;
  activeChapterIndex: number;
  totalChapters: number;
  activeChapterLabel: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  scrollProgress,
  activeChapterIndex,
  totalChapters,
  activeChapterLabel,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const readinessPct = Math.round(scrollProgress * 100);
  const chapterFormatted = `${String(activeChapterIndex + 1).padStart(2, '0')} / ${String(
    totalChapters
  ).padStart(2, '0')}`;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#050A18]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-5 py-3.5 md:px-10">
          <a
            href="#hero"
            className="font-serif text-xl font-medium tracking-tight text-white whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
          >
            MultipliersKraft
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#C9D2E6]"
          >
            {V1_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#F2B544] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#summit"
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FFD88A] via-[#F2B544] to-[#D9A441] px-5 py-2.5 text-sm font-semibold text-[#050A18] whitespace-nowrap shrink-0 shadow-[0_10px_30px_-10px_rgba(242,181,68,0.65)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD88A]"
            >
              Book an Executive Demo
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 bg-[#050A18]/95 px-5 py-5 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {V1_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-medium text-[#FAF7F0] transition-colors hover:bg-white/5 hover:text-[#F2B544]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#summit"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#FFD88A] via-[#F2B544] to-[#D9A441] px-6 py-3.5 text-sm font-semibold text-[#050A18]"
              >
                Book an Executive Demo
              </a>
            </nav>
          </div>
        )}
      </header>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-8 top-1/2 z-40 hidden h-[30vh] w-[1px] -translate-y-1/2 bg-white/15 xl:block"
      >
        <div
          className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#D9A441] to-[#FFD88A] transition-all duration-150"
          style={{ height: `${readinessPct}%` }}
        />
        <div
          className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#F2B544] shadow-[0_0_14px_#F2B544]"
          style={{ bottom: `${readinessPct}%` }}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-7 left-8 z-40 hidden xl:block"
      >
        <div className="text-[11px] uppercase tracking-[0.28em] text-[#C9D2E6]/65">
          Readiness
        </div>
        <div className="font-serif text-3xl leading-none text-white tabular-nums">
          {readinessPct}
          <span className="ml-1 font-sans text-xs text-[#F2B544]">%</span>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-7 right-8 z-40 hidden text-right xl:block"
      >
        <div className="text-[11px] uppercase tracking-[0.28em] text-[#C9D2E6]/65 tabular-nums">
          {chapterFormatted}
        </div>
        <div className="mt-1 font-serif text-lg text-white">{activeChapterLabel}</div>
      </div>
    </>
  );
};
