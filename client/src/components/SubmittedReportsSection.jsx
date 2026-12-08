import { useMemo, useState } from 'react';
import {
  ArrowsClockwise,
  CalendarBlank,
  Clock,
  ImageBroken,
  Lock,
  MagnifyingGlass,
  MapPin,
  Sparkle,
  Tag,
  WarningCircle,
} from '@phosphor-icons/react';
import RevealSection from './RevealSection.jsx';

/**
 * Public Campus Feed displaying submitted Lost and Found reports
 * with royal blue Lost badges, teal Found badges, and cyan AI status.
 */
export default function SubmittedReportsSection({
  reports,
  isLoading,
  error,
  onRefresh,
  onOpenForm,
}) {
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const lost = reports.filter((r) => r.type === 'lost').length;
    const found = reports.filter((r) => r.type === 'found').length;
    return { all: reports.length, lost, found };
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((report) => {
      if (filterType !== 'all' && report.type !== filterType) {
        return false;
      }
      if (!q) return true;
      return (
        report.itemName.toLowerCase().includes(q) ||
        report.category.toLowerCase().includes(q) ||
        report.location.toLowerCase().includes(q) ||
        report.description.toLowerCase().includes(q)
      );
    });
  }, [reports, filterType, searchQuery]);

  return (
    <RevealSection>
      <section
        id="submitted-reports-section"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-8"
      >
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[680px]">
            <p className="caption-3 uppercase tracking-widest text-[#22D3EE]">
              Public campus feed
            </p>
            <h2 className="heading-4 sm:heading-3 mt-2 text-[#F8FAFC]">
              Submitted lost and found reports
            </h2>
            <p className="body-6 mt-2 text-[#94A3B8]">
              Found item private verification clues are automatically withheld
              from this public directory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item or location"
                aria-label="Search submitted reports"
                className="body-6 w-full rounded-xl border border-[#1C2E4F] bg-[#0C1526] py-2 pr-3 pl-9 text-[#F8FAFC] placeholder-[#64748B] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              />
            </div>

            <div className="inline-flex rounded-xl border border-[#1C2E4F] bg-[#0C1526] p-1">
              {[
                { key: 'all', label: `All (${counts.all})` },
                { key: 'lost', label: `Lost (${counts.lost})` },
                { key: 'found', label: `Found (${counts.found})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterType(tab.key)}
                  className={`button-xsm rounded-lg px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] ${
                    filterType === tab.key
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onRefresh}
              className="button-sm inline-flex items-center gap-2 rounded-xl border border-[#1C2E4F] bg-[#0C1526] px-3 py-2 text-[#CBD5E1] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:bg-[#12203A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
            >
              <ArrowsClockwise
                size={14}
                className={isLoading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-300">
            <WarningCircle size={20} />
            <span className="body-5">{error}</span>
          </div>
        )}

        {isLoading && reports.length === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-4"
              >
                <div className="h-36 rounded-lg bg-[#12203A]" />
                <div className="mt-4 h-4 w-2/3 rounded bg-[#12203A]" />
                <div className="mt-2 h-3 w-full rounded bg-[#12203A]" />
                <div className="mt-2 h-3 w-4/5 rounded bg-[#12203A]" />
              </div>
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-8 text-center">
            <h3 className="title-2 text-[#F8FAFC]">
              {reports.length === 0
                ? 'Start by reporting a lost or found item'
                : 'No reports match your current filter'}
            </h3>
            <p className="body-6 mt-2 text-[#94A3B8]">
              {reports.length === 0
                ? 'Submitted reports appear here immediately for campus matching.'
                : 'Clear the search field or switch back to All.'}
            </p>
            {reports.length === 0 && onOpenForm && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenForm('lost')}
                  className="rr-btn-primary button-md rounded-xl px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
                >
                  Report lost item
                </button>
                <button
                  type="button"
                  onClick={() => onOpenForm('found')}
                  className="button-md rounded-xl border border-[#1C2E4F] bg-[#12203A] px-3 py-2 text-[#F8FAFC] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
                >
                  Report found item
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredReports.map((report) => {
              const isFound = report.type === 'found';
              return (
                <article
                  key={report.id}
                  className="flex flex-col rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270]"
                >
                  {/* Image Header */}
                  <div className="relative h-44 w-full overflow-hidden rounded-lg border border-[#1C2E4F] bg-[#12203A]">
                    {report.imageUrl ? (
                      <img
                        src={report.imageUrl}
                        alt={`${report.itemName} photograph`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#64748B]">
                        <ImageBroken size={24} />
                        <span className="caption-5">No photo uploaded</span>
                      </div>
                    )}

                    <div className="absolute top-2 left-2 flex items-center gap-2">
                      <span
                        className={`caption-3 rounded-lg px-2 py-1 uppercase tracking-wide ${
                          isFound
                            ? 'bg-[#14B8A6] text-[#042F2E]'
                            : 'bg-[#2563EB] text-white'
                        }`}
                      >
                        {report.type}
                      </span>
                      <span className="caption-4 rounded-lg border border-[#294270] bg-[#060B16]/90 px-2 py-1 font-mono text-[#CBD5E1]">
                        {report.id}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="title-3 text-[#F8FAFC]">
                        {report.itemName}
                      </h3>
                      <span className="caption-5 inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#294270] bg-[#12203A] px-2 py-1 text-[#CBD5E1]">
                        <Tag size={12} className="text-[#22D3EE]" />
                        {report.category}
                      </span>
                    </div>

                    <p className="body-6 mt-2 line-clamp-3 text-[#CBD5E1]">
                      {report.description}
                    </p>

                    <dl className="caption-4 mt-4 space-y-1 text-[#94A3B8]">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-[#22D3EE]" />
                        <span className="truncate">{report.location}</span>
                      </div>
                      <div className="flex items-center gap-4">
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

                    <div className="mt-auto pt-4">
                      {!isFound && report.uniqueDetails ? (
                        <div className="rounded-lg border border-[#1C2E4F] bg-[#12203A] p-3">
                          <p className="caption-3 text-[#22D3EE]">
                            Unique details
                          </p>
                          <p className="caption-4 mt-1 text-[#CBD5E1]">
                            {report.uniqueDetails}
                          </p>
                        </div>
                      ) : null}

                      {isFound && (
                        <div className="flex items-center gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#18140C] px-3 py-2 text-[#FBBF24]">
                          <Lock size={14} className="shrink-0" />
                          <span className="caption-4">
                            Private identifying clues protected
                          </span>
                        </div>
                      )}

                      {report.aiStatus === 'completed' && (
                        <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-2 text-[#22D3EE]">
                          <Sparkle size={14} className="shrink-0" />
                          <span className="caption-4">
                            Vision analyzed on backend
                          </span>
                        </div>
                      )}
                    </div>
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
