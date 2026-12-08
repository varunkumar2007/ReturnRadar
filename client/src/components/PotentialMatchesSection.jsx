import {
  ArrowsLeftRight,
  CalendarBlank,
  CheckCircle,
  Clock,
  ImageBroken,
  Lock,
  MagnifyingGlass,
  MapPin,
  Sliders,
  Tag,
  WarningCircle,
} from '@phosphor-icons/react';
import RevealSection from './RevealSection.jsx';

function getScoreStyles(score) {
  if (score >= 75) {
    return {
      badge: 'border-[#14B8A6]/45 bg-[#14B8A6]/15 text-[#2DD4BF]',
      tier: 'text-[#2DD4BF]',
      bar: 'bg-gradient-to-r from-[#2563EB] to-[#14B8A6]',
    };
  }
  if (score >= 50) {
    return {
      badge: 'border-[#3B82F6]/45 bg-[#2563EB]/20 text-[#93C5FD]',
      tier: 'text-[#60A5FA]',
      bar: 'bg-gradient-to-r from-[#2563EB] to-[#22D3EE]',
    };
  }
  return {
    badge: 'border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FBBF24]',
    tier: 'text-[#FBBF24]',
    bar: 'bg-[#F59E0B]',
  };
}

function ReportComparisonCard({ report }) {
  const isFound = report.type === 'found';

  return (
    <div className="flex flex-col rounded-2xl border border-[#1C2E4F] bg-[#12203A] p-2">
      <div className="flex items-center justify-between gap-2 p-2">
        <div className="flex items-center gap-2">
          <span
            className={`caption-3 rounded-lg px-2 py-1 uppercase tracking-wide ${
              isFound
                ? 'bg-[#14B8A6] text-[#042F2E]'
                : 'bg-[#2563EB] text-white'
            }`}
          >
            {report.type} item
          </span>
          <span className="caption-4 font-mono text-[#94A3B8]">{report.id}</span>
        </div>

        <span className="caption-4 inline-flex items-center gap-1 rounded-lg border border-[#294270] bg-[#0C1526] px-2 py-1 text-[#CBD5E1]">
          <Tag size={12} className="text-[#22D3EE]" />
          {report.category}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-2 sm:flex-row">
        <div className="h-32 w-full shrink-0 overflow-hidden rounded-lg border border-[#1C2E4F] bg-[#0C1526] sm:w-36">
          {report.imageUrl ? (
            <img
              src={report.imageUrl}
              alt={`${report.itemName} photograph`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#64748B]">
              <ImageBroken size={20} />
              <span className="caption-5">No photo</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="title-3 text-[#F8FAFC]">{report.itemName}</h4>
          <p className="caption-2 mt-2 line-clamp-3 text-[#CBD5E1]">
            {report.description}
          </p>

          <dl className="caption-4 mt-3 space-y-1 text-[#94A3B8]">
            <div className="flex items-center gap-2">
              <MapPin size={14} className="shrink-0 text-[#22D3EE]" />
              <span className="truncate">{report.location}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono">
                <CalendarBlank size={14} />
                {report.incidentDate}
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock size={14} />
                {report.approximateTime}
              </span>
            </div>
          </dl>
        </div>
      </div>

      {isFound ? (
        <div className="m-2 flex items-center gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#18140C] px-3 py-2 text-[#FBBF24]">
          <Lock size={14} className="shrink-0" />
          <span className="caption-4">
            Private identifying clues excluded from public matching
          </span>
        </div>
      ) : report.uniqueDetails ? (
        <div className="m-2 rounded-lg border border-[#1C2E4F] bg-[#0C1526] px-3 py-2">
          <span className="caption-3 text-[#22D3EE]">Unique details: </span>
          <span className="caption-4 text-[#CBD5E1]">
            {report.uniqueDetails}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Dedicated Potential Matches section with deep navy cards, cyan AI badges,
 * and royal-blue-to-teal compatibility score bars.
 */
export default function PotentialMatchesSection({
  matchesData,
  isCalculating,
  error,
  onFindMatches,
}) {
  const matches = matchesData?.matches || [];
  const totalPairs = matchesData?.totalPairsEvaluated ?? 0;

  return (
    <RevealSection>
      <section
        id="potential-matches-section"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-8"
      >
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[680px]">
            <div className="caption-4 inline-flex items-center gap-2 rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1 text-[#22D3EE]">
              <Sliders size={14} />
              <span>Initial rule based matching system</span>
            </div>
            <h2 className="heading-4 sm:heading-3 mt-3 text-[#F8FAFC]">
              Potential matches
            </h2>
            <p className="body-6 mt-2 text-[#94A3B8]">
              Compares lost reports against found reports using category, item
              name, description keywords, campus location, and reporting time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="caption-4 rounded-xl border border-[#1C2E4F] bg-[#0C1526] px-3 py-2 font-mono text-[#CBD5E1]">
              <span className="text-[#22D3EE]">{matches.length}</span> match
              {matches.length === 1 ? '' : 'es'} across{' '}
              <span className="text-[#F8FAFC]">{totalPairs}</span> pair
              {totalPairs === 1 ? '' : 's'}
            </div>

            <button
              type="button"
              onClick={onFindMatches}
              disabled={isCalculating}
              className="rr-btn-primary button-md inline-flex items-center gap-2 rounded-xl px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MagnifyingGlass size={16} weight="bold" />
              <span>{isCalculating ? 'Calculating...' : 'Find matches'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-300">
            <WarningCircle size={20} />
            <span className="body-5">{error}</span>
          </div>
        )}

        {isCalculating && matches.length === 0 ? (
          <div className="space-y-4">
            <div className="h-56 animate-pulse rounded-3xl border border-[#1C2E4F] bg-[#0C1526]" />
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-8 text-center">
            <ArrowsLeftRight size={32} className="mx-auto text-[#60A5FA]" />
            <h3 className="title-2 mt-3 text-[#F8FAFC]">
              No potential matches above threshold yet
            </h3>
            <p className="body-6 mx-auto mt-2 max-w-md text-[#94A3B8]">
              Submit a lost report and a found report with overlapping details,
              then click Find matches to calculate compatibility scores.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {matches.map((match) => {
              const scoreStyles = getScoreStyles(match.compatibilityScore);
              const isVisionMatch =
                match.matchingEngine === 'rule-based + gemini-vision';

              const factorEntries = [
                { label: 'Category', data: match.factors.category },
                { label: 'Item name', data: match.factors.itemName },
                { label: 'Description', data: match.factors.description },
                { label: 'Location', data: match.factors.location },
                { label: 'Date and time', data: match.factors.dateTime },
                ...(match.factors.visualAlignment?.applied
                  ? [
                      {
                        label: 'Visual alignment',
                        data: match.factors.visualAlignment,
                        isAi: true,
                      },
                    ]
                  : []),
              ];

              return (
                <article
                  key={match.matchId}
                  className="rr-card-glow rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-4"
                >
                  {/* Match Header */}
                  <div className="flex flex-col gap-3 rounded-2xl border border-[#1C2E4F] bg-[#12203A] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`button-sm rounded-lg border px-2 py-1 font-mono ${scoreStyles.badge}`}
                      >
                        {match.compatibilityScore}% match
                      </span>
                      <span className={`title-4 ${scoreStyles.tier}`}>
                        {match.compatibilityTier}
                      </span>
                      <span
                        className={`caption-4 rounded-lg border px-2 py-1 font-mono ${
                          isVisionMatch
                            ? 'border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE]'
                            : 'border-[#294270] bg-[#0C1526] text-[#94A3B8]'
                        }`}
                      >
                        {isVisionMatch ? 'rule based + vision' : 'rule based'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 sm:w-56">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#060B16]">
                        <div
                          className={`h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scoreStyles.bar}`}
                          style={{ width: `${match.compatibilityScore}%` }}
                        />
                      </div>
                      <span className="caption-3 font-mono text-[#F8FAFC]">
                        {match.compatibilityScore}/100
                      </span>
                    </div>
                  </div>

                  {/* Side by side Lost vs Found */}
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <ReportComparisonCard report={match.lostReport} />
                    <ReportComparisonCard report={match.foundReport} />
                  </div>

                  {/* Matching Factors */}
                  <div className="mt-4 rounded-2xl border border-[#1C2E4F] bg-[#12203A] p-4">
                    <div className="mb-3 flex flex-wrap gap-2">
                      {factorEntries.map(({ label, data, isAi }) => (
                        <span
                          key={label}
                          className={`caption-4 rounded-lg border px-2 py-1 font-mono ${
                            isAi && data.score > 0
                              ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]'
                              : data.score > 0
                                ? 'border-[#3B82F6]/40 bg-[#2563EB]/15 text-[#E0F2FE]'
                                : 'border-[#1C2E4F] bg-[#0C1526] text-[#64748B]'
                          }`}
                        >
                          {label}: {data.score}/{data.maxScore}
                        </span>
                      ))}
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2">
                      {match.explanations.map((reason, idx) => (
                        <li
                          key={idx}
                          className="caption-2 flex items-start gap-2 text-[#CBD5E1]"
                        >
                          <CheckCircle
                            size={16}
                            weight="fill"
                            className="mt-0.5 shrink-0 text-[#2DD4BF]"
                          />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </RevealSection>
  );
}
