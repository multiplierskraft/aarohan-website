import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { label: 'The story', href: '#hero' },
  { label: 'Games', href: '#worlds' },
  { label: 'Results', href: '#outcomes' },
  { label: 'How it works', href: '#debrief-flow' },
  { label: 'Questions', href: '#faq' },
];

/** The emblem's staircase and hexagon, redrawn in one colour. */
export const Mark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5" className={className} aria-hidden="true">
    <path d="M32 4 56 18v28L32 60 8 46V18z" strokeLinejoin="round" />
    <path d="M18 43h9v-9h9v-9h10" strokeLinecap="square" />
  </svg>
);

export const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  /** Clear over the story, solid once the page proper begins. */
  const [solid, setSolid] = useState(false);
  /** Dark lettering once the sun is up in the last scene. */
  const [dawn, setDawn] = useState(false);

  useEffect(() => {
    const read = () => {
      const story = document.getElementById('hero');
      setSolid(!story || story.getBoundingClientRect().bottom < 64);
      const last = document.getElementById('beat-11');
      setDawn(!!last && last.getBoundingClientRect().top < window.innerHeight * 0.3);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header className={`site-header ${solid || open ? 'site-header-solid' : dawn ? 'site-header-dawn' : ''}`}>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#hero" className="flex items-center gap-2.5 whitespace-nowrap">
          <Mark className="mark h-8 w-8 text-orange" />
          <span className="title !text-xl">AAROHAN</span>
          <span className="hidden text-sm opacity-80 sm:inline">by MultipliersKraft</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav-link whitespace-nowrap">{link.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a href="#summit" className="cap cap-gold cap-small max-sm:hidden">Book a demo</a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid h-11 w-11 place-items-center lg:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="wrap flex flex-col pb-8 lg:hidden">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="title border-t border-ink/15 py-3.5 !text-2xl">
              {link.label}
            </a>
          ))}
          <a href="#summit" onClick={() => setOpen(false)} className="cap cap-gold mt-4">Book a demo</a>
        </nav>
      )}
    </header>
  );
};
