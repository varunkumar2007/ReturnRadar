import { useState } from 'react';
import {
  Camera,
  CaretDown,
  MagnifyingGlass,
  ShieldCheck,
} from '@phosphor-icons/react';

const STEPS = [
  {
    step: '01',
    title: 'Submit a lost or found report',
    detail:
      'Enter the item details, campus location, date, and an optional photo. Finders also add private verification clues that stay hidden from public view.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Automatic compatibility matching',
    detail:
      'ReturnRadar compares lost and found reports across category, item name, description, campus zone, time, and Gemini visual alignment when configured.',
    icon: MagnifyingGlass,
  },
  {
    step: '03',
    title: 'Verify ownership and recover safely',
    detail:
      'Private clues stay protected on the server so finders can confirm the rightful owner before arranging a handover at a staffed campus location.',
    icon: ShieldCheck,
  },
];

const FAQS = [
  {
    question: 'How does ReturnRadar find potential matches?',
    answer:
      'Every lost report is compared against found reports on category, item name, description keywords, campus location, and reporting time for a 0 to 100 compatibility score. When Gemini Vision is configured, backend image analysis also contributes visual alignment signals.',
  },
  {
    question: 'Are private identifying clues shown publicly?',
    answer:
      'No. Private clues submitted on found item reports are stored separately on the server and never appear in public report cards, match details, or API responses.',
  },
  {
    question: 'Is uploading a photograph required?',
    answer:
      'No. Photographs are optional for both lost and found reports. You can upload a JPG, PNG, WEBP, or GIF image up to 5 MB and preview it before submitting.',
  },
  {
    question: 'Where should campus item handovers take place?',
    answer:
      'Always meet in well lit, public, or staffed campus spaces such as the Student Union front desk, Main Library circulation desk, or Campus Security.',
  },
];

/**
 * Concise 3-step explanation of how ReturnRadar works plus essential recovery FAQ.
 */
export default function HowItWorksAndFaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-8"
      >
        <div className="mb-8 max-w-[680px]">
          <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
            How ReturnRadar works
          </p>
          <h2
            id="how-it-works-heading"
            className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]"
          >
            From lost report to safe recovery in three steps
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className="flex flex-col rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-6 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#12203A] text-[#22D3EE]">
                    <Icon size={20} />
                  </div>
                  <span className="caption-4 font-mono text-[#60A5FA]">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="title-2 text-[#F8FAFC]">{item.title}</h3>
                <p className="body-6 mt-2 text-[#94A3B8]">{item.detail}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="faq-section"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:px-8"
      >
        <div className="mb-6 max-w-[680px]">
          <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
            Quick answers
          </p>
          <h2
            id="faq-heading"
            className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]"
          >
            Frequently asked questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className={`rounded-2xl border bg-[#0C1526] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? 'border-[#3B82F6]/50'
                    : 'border-[#1C2E4F] hover:border-[#294270]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <span className="title-3 text-[#F8FAFC]">{faq.question}</span>
                  <CaretDown
                    size={18}
                    className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'rotate-180 text-[#22D3EE]' : 'text-[#94A3B8]'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4">
                    <p className="body-6 text-[#CBD5E1]">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
