import { useState } from 'react';
import {
  CaretDown,
  ClockCountdown,
  LockKey,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import RevealSection from './RevealSection.jsx';

const BENEFITS = [
  {
    title: 'Structured intake in seconds',
    detail:
      'Capture campus zone, date, approximate time, and item photos in one guided report instead of scattered group chats.',
    icon: ClockCountdown,
  },
  {
    title: 'Protected verification clues',
    detail:
      'Private details submitted by finders stay isolated on the server so claimants must prove true ownership.',
    icon: LockKey,
  },
  {
    title: 'Transparent compatibility scoring',
    detail:
      'See exact point breakdowns across category, item name, description, campus location, and time for every match.',
    icon: SlidersHorizontal,
  },
];

const FAQS = [
  {
    question: 'How does ReturnRadar match lost and found items right now?',
    answer:
      'The current release runs a deterministic rule based engine that scores category, item name keywords, description overlap, campus location, and reporting timestamps from 0 to 100.',
  },
  {
    question: 'Are private identifying clues visible on public pages?',
    answer:
      'No. Clues entered on found item reports are stored in a separate server file and excluded from all public feeds and matching responses.',
  },
  {
    question: 'Do I have to upload a photograph to submit a report?',
    answer:
      'Photographs are optional on both lost and found forms. When you select a JPG, PNG, WEBP, or GIF under 5 MB, a preview appears before submission.',
  },
  {
    question: 'How do new reports affect existing potential matches?',
    answer:
      'Every new lost or found submission automatically recalculates compatibility pairs and updates the Potential Matches list without requiring a manual page reload.',
  },
  {
    question: 'Are Google Gemini and Firebase already active in this build?',
    answer:
      'Gemini Vision integration is implemented on the backend and activates once your server API key is configured. Firebase persistence connects in an upcoming stage.',
  },
  {
    question: 'What happens once a match looks promising?',
    answer:
      'In the upcoming verification stage, the ownership verification agent will quiz claimants privately using the hidden clues before coordinating a safe campus handover.',
  },
];

/**
 * Outcome driven benefits and plain language FAQ section.
 */
export default function BenefitsAndFaqSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  return (
    <>
      <RevealSection>
        <section
          aria-labelledby="benefits-heading"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-8"
        >
          <div className="mb-8 max-w-[680px]">
            <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
              Built for campus recovery
            </p>
            <h2
              id="benefits-heading"
              className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]"
            >
              Clear signals over noisy bulletin boards
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-6 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270]"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]">
                    <Icon size={20} />
                  </div>
                  <h3 className="title-2 text-[#F8FAFC]">{item.title}</h3>
                  <p className="body-6 mt-2 text-[#94A3B8]">{item.detail}</p>
                </article>
              );
            })}
          </div>
        </section>
      </RevealSection>

      <RevealSection>
        <section
          id="faq-section"
          aria-labelledby="faq-heading"
          className="mx-auto max-w-4xl scroll-mt-24 px-4 py-16 sm:px-8"
        >
          <div className="mb-8 max-w-[680px]">
            <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
              Frequently asked questions
            </p>
            <h2
              id="faq-heading"
              className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]"
            >
              How reporting, privacy, and matching work
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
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
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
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
      </RevealSection>
    </>
  );
}
