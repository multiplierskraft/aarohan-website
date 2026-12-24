import React from 'react';
import { ArrowRight, BookOpen, Compass, FileBarChart2, Lightbulb, MessageSquare, Trophy, Users } from 'lucide-react';
import { DEBRIEF_FLOW_STEPS, RADAR_DIMENSIONS } from '../data/aarohanData';

const ARCADE_USPS = [
  { icon: Trophy, label: 'Leaderboard', detail: 'Cohort momentum & milestone benchmarks' },
  { icon: Lightbulb, label: 'Smart Hints', detail: 'Contextual nudges when stuck under pressure' },
  { icon: Users, label: 'Guided by a Professional', detail: 'Expert-facilitated interactive sessions' },
  { icon: FileBarChart2, label: 'Individual Reports', detail: 'Personalized persona & behavioral scores' },
  { icon: Compass, label: 'Briefing', detail: 'Mission framing before stepping into play' },
  { icon: MessageSquare, label: 'Debriefing', detail: 'Structured reflection on choices & impact' },
  { icon: BookOpen, label: 'Journaling', detail: 'Self-assessment notes for lasting habits' },
];

export const DebriefFlow: React.FC = () => {
  return (
    <section id="debrief-flow" data-ch="Debrief Loop" className="relative py-20 md:py-32">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
              <span className="h-[1px] w-8 bg-current" />
              Competency &amp; Debrief Loop
            </div>
            <h2 className="mt-4 font-serif text-[clamp(2.1rem,4.2vw,3.75rem)] leading-[1.08] text-white [text-wrap:balance]">
              From simulated pressure to{' '}
              <span className="gold-sheen italic">Monday-morning habits.</span>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#C9D2E6]/80 md:text-base lg:col-span-5">
            AAROHAN integrates seamlessly with your existing L&amp;D academies and executive
            coaching—turning 100 minutes of self-paced play into structured behavioral debriefs.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {DEBRIEF_FLOW_STEPS.map((step, idx) => (
            <div
              key={step.stepNumber}
              className="glass-panel relative flex flex-col justify-between rounded-[24px] p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl italic text-[#F2B544] tabular-nums">
                    {step.stepNumber}
                  </span>
                  {idx < DEBRIEF_FLOW_STEPS.length - 1 && (
                    <ArrowRight
                      className="hidden h-4 w-4 text-[#C9D2E6]/40 lg:block"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <h3 className="mt-6 font-serif text-2xl leading-snug text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C9D2E6]/80">
                  {step.summary}
                </p>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4 text-xs font-medium tracking-wide text-[#FFD88A]">
                {step.artifact}
              </div>
            </div>
          ))}
        </div>

        {/* Clean unboxed competency index */}
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-xs text-[#C9D2E6]/75">
          <span className="font-semibold uppercase tracking-[0.2em] text-[#F2B544]">
            Measured Competencies
          </span>
          {RADAR_DIMENSIONS.map((dim) => (
            <React.Fragment key={dim}>
              <span aria-hidden="true">·</span>
              <span className="text-[#FAF7F0]">{dim}</span>
            </React.Fragment>
          ))}
        </div>

        {/* Arcade USPs & Feature Suite */}
        <div className="mt-12 rounded-[26px] border border-[#F2B544]/25 bg-[#081326]/70 p-7 backdrop-blur-xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#F2B544]">
                Built Into Every AAROHAN Arcade Experience
              </div>
              <h3 className="mt-1 font-serif text-2xl text-white">
                Complete self-assessment &amp; guided facilitation toolkit
              </h3>
            </div>
            <a
              href="#summit"
              className="inline-flex items-center gap-2 rounded-full bg-[#F2B544] px-5 py-2.5 text-xs font-semibold text-[#050A18] transition-colors hover:bg-[#FFD88A]"
            >
              Experience the Arcade
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ARCADE_USPS.map((usp) => {
              const Icon = usp.icon;
              return (
                <div
                  key={usp.label}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F2B544]/15 text-[#F2B544]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{usp.label}</div>
                    <div className="mt-0.5 text-xs leading-relaxed text-[#C9D2E6]/75">
                      {usp.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
