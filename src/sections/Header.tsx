import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { label: 'Why', href: '#why' },
  { label: 'Who it’s for', href: '#audience' },
  { label: 'Worlds', href: '#worlds' },
  { label: 'Dashboards', href: '#dashboards' },
  { label: 'Skills', href: '#skills' },
  { label: 'Questions', href: '#faq' },
];

/** The emblem's staircase and hexagon, redrawn in one colour. */
export const Mark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5" className={className} aria-hidden="true">
    <path d="M32 4 56 18v28L32 60 8 46V18z" strokeLinejoin="round" />
    <path d="M18 43h9v-9h9v-9h10" strokeLinecap="square" />
  </svg>
);

/** `home` is where the sections live, when the header is on another page. */
export const Header: React.FC<{ home?: string }> = ({ home = '' }) => {
  const [open, setOpen] = useState(false);
  /** Clear at the very top, solid once text can slide underneath. */
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const read = () => setSolid(window.scrollY > 24);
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
    <header className={`site-header ${solid || open ? 'site-header-solid' : ''}`}>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href={home || '#hero'} className="flex items-center gap-2.5 whitespace-nowrap">
          <Mark className="mark h-8 w-8 text-amber" />
          <span className="title !text-xl">AAROHAN</span>
          <span className="hidden text-sm opacity-80 sm:inline">by MultipliersKraft</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={home + link.href} className="nav-link whitespace-nowrap">{link.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a href={`${home}#summit`} className="cap cap-gold cap-small max-sm:hidden">Book a demo</a>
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
            <a key={link.href} href={home + link.href} onClick={() => setOpen(false)} className="title border-t border-white/20 py-3.5 !text-2xl">
              {link.label}
            </a>
          ))}
          <a href={`${home}#summit`} onClick={() => setOpen(false)} className="cap cap-gold mt-4">Book a demo</a>
        </nav>
      )}
    </header>
  );
};
