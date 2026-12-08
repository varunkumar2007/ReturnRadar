import { X } from '@phosphor-icons/react';

const CONTENT = {
  privacy: {
    title: 'Privacy notice',
    body: [
      'ReturnRadar separates public item descriptions from private verification clues submitted for found items.',
      'Private clues are stored strictly on the backend server and are never included in public reports or matching feeds.',
      'Uploaded item photographs are used solely to help identify misplaced campus belongings.',
    ],
  },
  terms: {
    title: 'Campus usage terms',
    body: [
      'ReturnRadar is a campus lost and found coordination tool built for university hackathon demonstration.',
      'Submit accurate descriptions for lost or found items and never include sensitive personal identification numbers in public fields.',
      'All handovers should take place in well lit, staffed campus locations.',
    ],
  },
};

/**
 * Accessible modal for footer privacy and terms links.
 */
export default function LegalModal({ docType, onClose }) {
  if (!docType || !CONTENT[docType]) return null;
  const doc = CONTENT[docType];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B16]/80 p-4 backdrop-blur-sm"
    >
      <div className="rr-card-glow w-full max-w-lg rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="legal-modal-title" className="heading-6 text-[#F8FAFC]">
            {doc.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-xl border border-[#1C2E4F] bg-[#12203A] p-2 text-[#94A3B8] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {doc.body.map((paragraph) => (
            <p key={paragraph} className="body-6 text-[#CBD5E1]">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rr-btn-primary button-md rounded-xl px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
