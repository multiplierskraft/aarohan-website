import React, { useEffect, useState } from 'react';
import { COUNCIL, GROVE_NIGHT } from '../data/images';
import { Mark } from './Header';

export interface BookingIntent {
  group?: string;
  message: string;
}

const EMPTY = { name: '', role: '', company: '', email: '', group: 'First-time managers', message: '' };
const GROUPS = ['First-time managers', 'Mid-level leaders', 'Senior leadership team', 'High-potential pipeline', 'Mixed cohort'];

const PEEKERS = ['puffball', 'morel', 'elder', 'inkcap', 'chanterelle'];

export const Booking: React.FC<{ intent: BookingIntent | null }> = ({ intent }) => {
  const [form, setForm] = useState(EMPTY);
  const [suggested, setSuggested] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ referenceId: string; message: string } | null>(null);

  useEffect(() => {
    if (!intent) return;
    setReceipt(null);
    // Replace our own earlier suggestion, never something the visitor typed.
    setForm((prev) => ({
      ...prev,
      group: intent.group ?? prev.group,
      message: !prev.message || prev.message === suggested ? intent.message : prev.message,
    }));
    setSuggested(intent.message);
  }, [intent]);

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.company.trim() || !form.email.trim()) {
      setError('Please fill in your name, company and work email.');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const response = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        setReceipt({ referenceId: data.referenceId, message: data.message });
        setForm(EMPTY);
      } else {
        setError(data.error || 'We couldn’t send your request. Please check your details.');
      }
    } catch {
      setError('We couldn’t reach the server. Please try again, or email consult@multiplierskraft.com.');
    } finally {
      setSending(false);
    }
  };

  const field = (name: 'name' | 'role' | 'company' | 'email', label: string, more: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block text-[15px] font-semibold">
      {label}
      <input id={`book-${name}`} name={name} value={form[name]} onChange={change} className="field" {...more} />
    </label>
  );

  return (
    <section id="summit" className="relative overflow-hidden bg-night text-white">
      <img src={GROVE_NIGHT} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-night/70" />
      <div className="wrap relative grid gap-10 pt-24 pb-16 lg:grid-cols-[1fr_minmax(0,35rem)] lg:gap-16 lg:py-36">
        <div>
          <h2 className="title !text-[clamp(2.6rem,5.6vw,5.6rem)]">The summit is waiting</h2>
          <p className="mt-5 max-w-[28rem] text-lg leading-relaxed lg:text-xl">
            Tell us about your leadership group. We’ll show you how AAROHAN would run for your
            context and your competencies.
          </p>
        </div>

        <div className="relative mt-24 lg:mt-16">
        <div className="peekers" aria-hidden="true">
          {PEEKERS.map((id) => <img key={id} src={COUNCIL(id)} alt="" loading="lazy" className={`peeker-${id}`} />)}
        </div>
        <div className="relative rounded-[2rem] bg-white p-6 text-ink sm:p-9">
          {receipt ? (
            <div role="status">
              <Mark className="h-14 w-14 text-orange" />
              <h3 className="title mt-6 !text-3xl">Request received</h3>
              <p className="mt-3 text-[17px] leading-relaxed">{receipt.message}</p>
              <p className="mt-3 text-[17px]">Your reference is <strong>{receipt.referenceId}</strong>.</p>
              <button type="button" onClick={() => setReceipt(null)} className="cap cap-line mt-7">Send another request</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <h3 className="title !text-[1.7rem] sm:col-span-2">Book a demo</h3>
              {field('name', 'Name', { required: true, autoComplete: 'name' })}
              {field('role', 'Role (optional)', { autoComplete: 'organization-title', placeholder: 'CHRO, VP L&D' })}
              {field('company', 'Company', { required: true, autoComplete: 'organization' })}
              {field('email', 'Work email', { required: true, type: 'email', autoComplete: 'email', placeholder: 'name@company.com' })}
              <label className="block text-[15px] font-semibold sm:col-span-2">
                Leadership group
                <select id="book-group" name="group" value={form.group} onChange={change} className="field">
                  {GROUPS.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="block text-[15px] font-semibold sm:col-span-2">
                What would success look like? (optional)
                <textarea id="book-message" name="message" rows={3} value={form.message} onChange={change} className="field resize-y" />
              </label>
              {error && <p role="alert" className="rounded-xl bg-[#ffe1d6] px-4 py-3 text-[15px] sm:col-span-2">{error}</p>}
              <button type="submit" disabled={sending} className="cap cap-gold sm:col-span-2">
                {sending ? 'Sending…' : 'Request a demo'}
              </button>
              <p className="text-[15px] text-ink/70 sm:col-span-2">A MultipliersKraft consultant will be in touch.</p>
            </form>
          )}
        </div>
        </div>
      </div>
    </section>
  );
};

export const SiteFooter: React.FC = () => (
  <footer className="bg-[#02141c] py-12 text-white">
    <div className="wrap grid gap-8 text-[15px] md:grid-cols-[1.6fr_1fr_1fr]">
      <div>
        <p className="flex items-center gap-2.5"><Mark className="h-8 w-8" /><span className="title !text-xl">AAROHAN</span></p>
        <p className="mt-4 max-w-[24rem] text-lg leading-snug">Your strategy is only as strong as the talent who carry it.</p>
      </div>
      <address className="grid content-start gap-2 not-italic">
        <a href="mailto:consult@multiplierskraft.com" className="nav-link w-fit">consult@multiplierskraft.com</a>
        <a href="https://www.multiplierskraft.com" target="_blank" rel="noreferrer" className="nav-link w-fit">www.multiplierskraft.com</a>
        <span>Bengaluru, Karnataka, India</span>
      </address>
      <p className="text-white/75 md:text-right">© 2026 MultipliersKraft<br />Delivering Impact.</p>
    </div>
  </footer>
);
