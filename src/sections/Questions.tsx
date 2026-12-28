import React from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/aarohanData';
import { COUNCIL } from '../data/images';

export const Questions: React.FC = () => (
  <section id="faq" className="overflow-hidden bg-gold pt-24 lg:pt-32">
    <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
      <div className="flex flex-col">
        <h2 className="title">Questions leaders ask us</h2>
        <p className="mt-5 text-lg leading-relaxed">
          Don’t see yours? Write to <a href="mailto:consult@multiplierskraft.com" className="link">consult@multiplierskraft.com</a>
        </p>
        <div className="relative mt-auto hidden w-60 pt-10 lg:block">
          <span className="bubble bubble-side" aria-hidden="true">I’m in a hurry. Is there a short version?</span>
          <img src={COUNCIL('inkcap')} alt="Inkcap" loading="lazy" className="-mb-6 block w-full" />
        </div>
      </div>
      <div className="pb-20 lg:pb-32">
        {FAQ_ITEMS.map((item, i) => (
          <details key={item.question} open={i === 0} className="faq">
            <summary><span>{item.question.replace("Isn't", 'Isn’t')}</span><Plus className="h-6 w-6 shrink-0" aria-hidden="true" /></summary>
            <p className="max-w-[42rem] pb-6 text-[17px] leading-relaxed">{item.answer.replace("No—it's", 'No, it’s').replaceAll('—', ', ')}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
