import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Broadcast,
  CheckCircle,
  WarningCircle,
} from '@phosphor-icons/react';
import Navbar from './components/Navbar.jsx';
import AgentPipelineSection from './components/AgentPipelineSection.jsx';
import ReportForm from './components/ReportForm.jsx';
import PotentialMatchesSection from './components/PotentialMatchesSection.jsx';
import SubmittedReportsSection from './components/SubmittedReportsSection.jsx';
import TaglineRevealSection from './components/TaglineRevealSection.jsx';
import BenefitsAndFaqSection from './components/BenefitsAndFaqSection.jsx';
import LegalModal from './components/LegalModal.jsx';
import {
  calculateMatches,
  fetchApiHealth,
  fetchMatches,
  fetchReports,
} from './services/api.js';

export default function App() {
  const [healthState, setHealthState] = useState({
    status: 'checking',
    data: null,
    error: null,
  });
  const [activeForm, setActiveForm] = useState(null);
  const [activeSection, setActiveSection] = useState('hero');
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState('');

  const [matchesData, setMatchesData] = useState({
    matches: [],
    totalPairsEvaluated: 0,
  });
  const [isCalculatingMatches, setIsCalculatingMatches] = useState(false);
  const [matchesError, setMatchesError] = useState('');
  const [legalDoc, setLegalDoc] = useState(null);

  const isNotFoundRoute =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html';

  const checkHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, status: 'checking', error: null }));
    try {
      const data = await fetchApiHealth();
      setHealthState({ status: 'online', data, error: null });
    } catch (err) {
      setHealthState({
        status: 'offline',
        data: null,
        error: err.message || 'Unable to reach API server.',
      });
    }
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
    setReportsError('');
    try {
      const data = await fetchReports();
      setReports(data);
    } catch (err) {
      setReportsError(err.message || 'Failed to load submitted reports.');
    } finally {
      setReportsLoading(false);
    }
  }, []);

  const loadMatches = useCallback(async () => {
    setMatchesError('');
    try {
      const data = await fetchMatches();
      setMatchesData(data);
    } catch (err) {
      setMatchesError(err.message || 'Failed to load potential matches.');
    }
  }, []);

  const handleFindMatches = useCallback(async () => {
    setIsCalculatingMatches(true);
    setMatchesError('');
    try {
      const data = await calculateMatches();
      setMatchesData(data);
    } catch (err) {
      setMatchesError(err.message || 'Failed to calculate potential matches.');
    } finally {
      setIsCalculatingMatches(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    loadReports();
    loadMatches();
  }, [checkHealth, loadReports, loadMatches]);

  useEffect(() => {
    if (activeForm) {
      document
        .getElementById('report-form-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeForm]);

  function handleOpenForm(mode) {
    setActiveForm(mode);
    setActiveSection('form');
  }

  function handleNavigate(targetId) {
    if (targetId === 'hero') {
      setActiveSection('hero');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (targetId === 'potential-matches-section') setActiveSection('matches');
    if (targetId === 'submitted-reports-section') setActiveSection('reports');

    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleReportSubmitted() {
    await Promise.all([loadReports(), loadMatches()]);
  }

  if (isNotFoundRoute) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060B16] px-4 text-center text-[#F8FAFC]">
        <div className="rr-card-glow max-w-md rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3B82F6]/40 bg-[#2563EB]/20 text-[#22D3EE]">
            <Broadcast size={24} />
          </div>
          <p className="caption-3 mt-4 font-mono text-[#22D3EE]">404</p>
          <h1 className="heading-4 mt-2 text-[#F8FAFC]">Page not found</h1>
          <p className="body-6 mt-2 text-[#94A3B8]">
            This ReturnRadar route does not exist. Return to the main campus
            lost and found workspace.
          </p>
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', '/');
              window.location.reload();
            }}
            className="rr-btn-primary button-md mt-6 inline-flex items-center gap-2 rounded-xl px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
          >
            Back to ReturnRadar
          </button>
        </div>
      </div>
    );
  }

  const geminiStatus = healthState.data?.integrations?.gemini || 'pending';
  const firebaseStatus = healthState.data?.integrations?.firebase || 'pending';

  return (
    <div className="min-h-screen bg-[#060B16] text-[#F8FAFC]">
      <a
        href="#main-content"
        className="rr-btn-primary button-sm sr-only fixed top-4 left-4 z-50 rounded-xl px-3 py-2 focus:not-sr-only"
      >
        Skip to content
      </a>

      <Navbar
        healthState={healthState}
        onRefreshHealth={checkHealth}
        activeSection={activeSection}
        activeForm={activeForm}
        onOpenForm={handleOpenForm}
        onNavigate={handleNavigate}
        matchCount={matchesData?.matches?.length || 0}
        reportCount={reports.length}
      />

      <main id="main-content" className="pt-20">
        {/* Hero Section with deep navy base and soft blue atmospheric glow */}
        <section
          aria-labelledby="hero-heading"
          className="rr-hero-glow mx-auto max-w-6xl rounded-3xl px-4 py-16 sm:px-8 lg:py-24"
        >
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="caption-4 inline-flex items-center gap-2 rounded-xl border border-[#1C2E4F] bg-[#0C1526] px-3 py-1 text-[#CBD5E1]">
                <span className="h-2 w-2 rounded-full bg-[#22D3EE]" />
                <span>Campus lost and found recovery</span>
                <span className="font-mono text-[#64748B]">•</span>
                <span className="font-mono text-[#22D3EE]">
                  {reports.length} active report{reports.length === 1 ? '' : 's'}
                </span>
              </div>

              <h1
                id="hero-heading"
                className="heading-3 sm:heading-1 mt-6 max-w-[680px] bg-gradient-to-r from-[#FFFFFF] via-[#E0F2FE] to-[#60A5FA] bg-clip-text text-transparent"
              >
                Reuniting campus items
                <br />
                with detective precision.
              </h1>

              <p className="body-3 mt-6 max-w-[680px] text-[#94A3B8]">
                Submit structured lost or found reports in seconds, surface
                compatible matches with clear scoring breakdowns, and keep
                private ownership clues hidden until verification.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleOpenForm('lost')}
                  className="rr-btn-primary button-md inline-flex items-center gap-2 rounded-xl px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
                >
                  <span>Report lost item</span>
                  <ArrowRight size={16} weight="bold" />
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenForm('found')}
                  className="button-sm rounded-xl border border-[#1C2E4F] bg-[#0C1526] px-3 py-2 text-[#CBD5E1] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:bg-[#12203A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
                >
                  Or report a found item
                </button>
              </div>
            </div>

            {/* System Diagnostics Card */}
            <aside aria-label="System diagnostics" className="lg:col-span-5">
              <div className="rr-card-glow rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-4">
                <div className="flex items-center justify-between rounded-2xl border border-[#1C2E4F] bg-[#12203A] p-4">
                  <div>
                    <p className="caption-3 uppercase tracking-wider text-[#22D3EE]">
                      Live system diagnostics
                    </p>
                    <h2 className="title-2 mt-1 text-[#F8FAFC]">
                      Backend and integrations
                    </h2>
                  </div>
                  {healthState.status === 'online' ? (
                    <CheckCircle
                      size={24}
                      weight="fill"
                      className="text-[#2DD4BF]"
                    />
                  ) : (
                    <WarningCircle
                      size={24}
                      weight="fill"
                      className="text-[#FBBF24]"
                    />
                  )}
                </div>

                <dl className="mt-4 space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-[#1C2E4F] bg-[#12203A] px-3 py-2">
                    <dt className="caption-2 text-[#94A3B8]">Express API</dt>
                    <dd
                      className={`caption-3 font-mono ${
                        healthState.status === 'online'
                          ? 'text-[#2DD4BF]'
                          : healthState.status === 'checking'
                            ? 'text-[#FBBF24]'
                            : 'text-rose-400'
                      }`}
                    >
                      {healthState.status === 'online'
                        ? 'Online'
                        : healthState.status === 'checking'
                          ? 'Checking'
                          : 'Offline'}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#1C2E4F] bg-[#12203A] px-3 py-2">
                    <dt className="caption-2 text-[#94A3B8]">Matching engine</dt>
                    <dd className="caption-4 rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2 py-1 font-mono text-[#22D3EE]">
                      Rule based active
                    </dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#1C2E4F] bg-[#12203A] px-3 py-2">
                    <dt className="caption-2 text-[#94A3B8]">
                      Firebase Firestore and Storage
                    </dt>
                    <dd
                      className={`caption-4 rounded-lg border px-2 py-1 font-mono ${
                        firebaseStatus === 'configured'
                          ? 'border-[#14B8A6]/35 bg-[#14B8A6]/10 text-[#2DD4BF]'
                          : 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FBBF24]'
                      }`}
                    >
                      {firebaseStatus}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-[#1C2E4F] bg-[#12203A] px-3 py-2">
                    <dt className="caption-2 text-[#94A3B8]">
                      Google Gemini API
                    </dt>
                    <dd
                      className={`caption-4 rounded-lg border px-2 py-1 font-mono ${
                        geminiStatus === 'configured'
                          ? 'border-[#14B8A6]/35 bg-[#14B8A6]/10 text-[#2DD4BF]'
                          : 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FBBF24]'
                      }`}
                    >
                      {geminiStatus}
                    </dd>
                  </div>
                </dl>

                {healthState.error && (
                  <p className="caption-4 mt-3 rounded-lg border border-rose-500/40 bg-[#12203A] p-3 text-rose-300">
                    {healthState.error} Start the Express server on port 5001.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* Active Lost / Found Report Form */}
        {activeForm && (
          <ReportForm
            mode={activeForm}
            onSwitchMode={setActiveForm}
            onClose={() => setActiveForm(null)}
            onReportSubmitted={handleReportSubmitted}
          />
        )}

        {/* Rule Based Potential Matches */}
        <PotentialMatchesSection
          matchesData={matchesData}
          isCalculating={isCalculatingMatches}
          error={matchesError}
          onFindMatches={handleFindMatches}
        />

        {/* Public Submitted Reports Feed */}
        <SubmittedReportsSection
          reports={reports}
          isLoading={reportsLoading}
          error={reportsError}
          onRefresh={loadReports}
          onOpenForm={handleOpenForm}
        />

        {/* Mandatory Word-by-Word Tagline Reveal */}
        <TaglineRevealSection />

        {/* 4 Specialized Agents */}
        <AgentPipelineSection />

        {/* Benefits & FAQ */}
        <BenefitsAndFaqSection />
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#1C2E4F] bg-[#0C1526] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="title-4 text-[#F8FAFC]">ReturnRadar</p>
            <p className="caption-4 mt-1 text-[#94A3B8]">
              AI campus lost and found detective
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="caption-4 text-[#94A3B8] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="caption-4 text-[#94A3B8] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              Terms of use
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('hero')}
              className="button-xsm inline-flex items-center gap-1 rounded-xl border border-[#1C2E4F] bg-[#12203A] px-3 py-2 text-[#CBD5E1] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
            >
              <ArrowUp size={12} />
              Back to top
            </button>
          </div>
        </div>
      </footer>

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
