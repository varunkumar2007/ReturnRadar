import {
  Camera,
  MagnifyingGlass,
  PaperPlaneTilt,
  ShieldCheck,
} from '@phosphor-icons/react';
import RevealSection from './RevealSection.jsx';

const AGENTS = [
  {
    step: '01',
    name: 'Vision and intake agent',
    role: 'Multimodal extraction',
    description:
      'Analyzes uploaded item photographs and descriptions to extract brand, color, condition, and hidden identifying clues.',
    icon: Camera,
  },
  {
    step: '02',
    name: 'Detective matching agent',
    role: 'Cross report reasoning',
    description:
      'Compares lost and found reports across item attributes, campus zones, and timelines with transparent compatibility scores.',
    icon: MagnifyingGlass,
  },
  {
    step: '03',
    name: 'Ownership verification agent',
    role: 'Private gatekeeper',
    description:
      'Asks targeted private questions based on hidden visual clues so only the rightful owner can claim an item.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    name: 'Return coordinator agent',
    role: 'Safe campus handover',
    description:
      'Sends notifications, recommends public campus pickup points, and issues a handover verification code.',
    icon: PaperPlaneTilt,
  },
];

/**
 * How it works: 4 specialized agents orchestrated by ReturnRadar.
 */
export default function AgentPipelineSection() {
  return (
    <RevealSection>
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-[680px]">
            <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
              Central orchestrator architecture
            </p>
            <h2 className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]">
              Four specialized agents working together
            </h2>
          </div>
          <p className="body-6 max-w-md text-[#94A3B8]">
            Every report moves through a coordinated pipeline from intake
            analysis to verified campus handover.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((agent) => {
            const Icon = agent.icon;
            return (
              <article
                key={agent.step}
                className="flex flex-col rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-4 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:bg-[#12203A]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#12203A] text-[#22D3EE]">
                    <Icon size={20} weight="regular" />
                  </div>
                  <span className="caption-4 font-mono text-[#60A5FA]">
                    AGENT {agent.step}
                  </span>
                </div>

                <h3 className="title-3 text-[#F8FAFC]">{agent.name}</h3>
                <p className="caption-4 mt-1 text-[#22D3EE]">{agent.role}</p>
                <p className="body-6 mt-3 text-[#CBD5E1]">
                  {agent.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </RevealSection>
  );
}
