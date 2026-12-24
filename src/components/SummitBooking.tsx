import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Mail, MapPin } from 'lucide-react';
import { AarohanLogo } from './AarohanLogo';

interface FormState {
  name: string;
  role: string;
  company: string;
  email: string;
  group: string;
  message: string;
}

interface SubmissionReceipt {
  referenceId: string;
  message: string;
  email: string;
}

interface SummitBookingProps {
  preselectedWorld?: string | null;
}

const INITIAL_FORM: FormState = {
  name: '',
  role: '',
  company: '',
  email: '',
  group: 'First-time managers',
  message: '',
};

export const SummitBooking: React.FC<SummitBookingProps> = ({ preselectedWorld }) => {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (!preselectedWorld) return;
    setReceipt(null);
    setForm((prev) => ({
      ...prev,
      message: prev.message.includes(preselectedWorld)
        ? prev.message
        : `Interested in piloting ${preselectedWorld} for our leadership cohort.`,
    }));
  }, [preselectedWorld]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!form.name.trim() || !form.company.trim() || !form.email.trim()) {
      setErrorMsg('Please fill in your name, company, and work email.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/demo-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.error || 'Could not submit request. Please check your details.');
      } else {
        setReceipt({
          referenceId: data.referenceId,
          message: data.message,
          email: form.email,
        });
        setForm(INITIAL_FORM);
      }
    } catch {
      setErrorMsg('Network issue while sending request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="summit"
      data-ch="The Summit"
      className="relative flex min-h-screen items-center py-28 md:py-36"
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-12">
        <h2 className="text-center font-serif text-[clamp(3.25rem,8.5vw,8.75rem)] leading-[0.94] tracking-[-0.03em] text-white drop-shadow-[0_10px_50px_rgba(5,10,24,0.6)]">
          The summit is
          <br />
          <em className="gold-sheen italic">waiting.</em>
        </h2>

        <div className="mt-8 mb-14 flex flex-wrap items-center justify-center gap-4 text-xs uppercase tracking-[0.28em] text-[#C9D2E6]/75">
          <span>
            <strong className="mr-1.5 font-serif text-xl font-medium normal-case tracking-normal text-[#F2B544]">
              A
            </strong>
            Acquire
          </span>
          <span aria-hidden="true" className="text-[#F2B544]/60">
            —
          </span>
          <span>
            <strong className="mr-1.5 font-serif text-xl font-medium normal-case tracking-normal text-[#F2B544]">
              R
            </strong>
            Retain
          </span>
          <span aria-hidden="true" className="text-[#F2B544]/60">
            —
          </span>
          <span>
            <strong className="mr-1.5 font-serif text-xl font-medium normal-case tracking-normal text-[#F2B544]">
              M
            </strong>
            Multiply
          </span>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="glass-panel relative flex flex-col justify-between gap-8 overflow-hidden rounded-[28px] p-8 sm:p-10 lg:col-span-5">
            <div className="relative z-10">
              <AarohanLogo className="mb-6 h-14 w-14 rounded-2xl shadow-[0_12px_30px_-10px_rgba(242,181,68,0.4)]" />
              <h3 className="font-serif text-3xl leading-[1.16] text-white sm:text-[2.15rem]">
                Strength isn&apos;t in adding capability. It&apos;s in{' '}
                <em className="italic text-[#F2B544]">multiplying</em> it.
              </h3>
              <p className="mt-4 text-base leading-relaxed text-[#C9D2E6]/80">
                Tell us about your leadership group. We&apos;ll show you how AAROHAN would run for
                your context and your competencies.
              </p>
            </div>

            <div className="relative z-10 flex flex-col gap-3 text-sm text-[#C9D2E6]/85">
              <a
                href="mailto:consult@multiplierskraft.com"
                className="inline-flex items-center gap-2.5 text-[#F2B544] transition-colors hover:text-[#FFD88A]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                consult@multiplierskraft.com
              </a>
              <a
                href="https://www.multiplierskraft.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 text-[#F2B544] transition-colors hover:text-[#FFD88A]"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                www.multiplierskraft.com
              </a>
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#C9D2E6]/60" aria-hidden="true" />
                Bengaluru, Karnataka, India
              </span>
            </div>
          </div>

          <div className="glass-panel rounded-[28px] p-7 sm:p-10 lg:col-span-7">
            {receipt ? (
              <div className="flex h-full flex-col justify-center py-6">
                <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#8FD9B6]/40 bg-[#8FD9B6]/10 text-[#8FD9B6]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <div className="text-xs font-semibold uppercase tracking-[0.26em] text-[#F2B544] tabular-nums">
                  Request Confirmed · Ref {receipt.referenceId}
                </div>
                <h3 className="mt-2 font-serif text-3xl text-white">
                  Your ascent briefing is scheduled for follow-up.
                </h3>
                <p className="mt-3 max-w-lg text-base leading-relaxed text-[#C9D2E6]/85">
                  {receipt.message} We&apos;ll prepare a tailored walkthrough of Tree of Life for
                  your cohort.
                </p>
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#F2B544] hover:text-[#F2B544] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
                  >
                    Submit another inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                noValidate
              >
                <h3 className="font-serif text-2xl text-white sm:col-span-2 sm:text-[1.75rem]">
                  Book a leadership simulation
                </h3>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="fn"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    Name
                  </label>
                  <input
                    id="fn"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    placeholder="Full name"
                    className="rounded-xl border border-white/15 bg-[#050A18]/60 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="fr"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    Role
                  </label>
                  <input
                    id="fr"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="e.g. CHRO, VP L&D"
                    autoComplete="organization-title"
                    className="rounded-xl border border-white/15 bg-[#050A18]/60 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="fc"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    Company
                  </label>
                  <input
                    id="fc"
                    name="company"
                    required
                    value={form.company}
                    onChange={handleChange}
                    autoComplete="organization"
                    placeholder="Organisation name"
                    className="rounded-xl border border-white/15 bg-[#050A18]/60 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="fe"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    Work email
                  </label>
                  <input
                    id="fe"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    placeholder="name@company.com"
                    className="rounded-xl border border-white/15 bg-[#050A18]/60 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  />
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label
                    htmlFor="fg"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    Leadership group
                  </label>
                  <select
                    id="fg"
                    name="group"
                    value={form.group}
                    onChange={handleChange}
                    className="rounded-xl border border-white/15 bg-[#050A18]/75 px-4 py-3.5 text-sm text-white focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  >
                    <option value="First-time managers">First-time managers</option>
                    <option value="Mid-level leaders">Mid-level leaders</option>
                    <option value="Senior leadership team">Senior leadership team</option>
                    <option value="High-potential pipeline">High-potential pipeline</option>
                    <option value="Mixed cohort">Mixed cohort</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label
                    htmlFor="fm"
                    className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9D2E6]/75"
                  >
                    What would success look like?
                  </label>
                  <textarea
                    id="fm"
                    name="message"
                    rows={3}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="The leadership shift you want to see"
                    className="rounded-xl border border-white/15 bg-[#050A18]/60 px-4 py-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#F2B544] focus:outline-none focus:ring-2 focus:ring-[#F2B544]/25"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#E8795B]/50 bg-[#E8795B]/10 px-4 py-3 text-sm text-[#FFD88A] sm:col-span-2"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#FFD88A] via-[#F2B544] to-[#D9A441] px-8 py-4 text-sm font-semibold text-[#050A18] shadow-[0_18px_50px_-15px_rgba(242,181,68,0.8)] transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 sm:col-span-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD88A]"
                >
                  {submitting ? 'Submitting request...' : 'Start the ascent'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="text-center text-xs text-white/55 sm:col-span-2">
                  A MultipliersKraft consultant will be in touch.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
