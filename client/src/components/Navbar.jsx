import { useEffect, useState } from 'react';
import { ArrowsClockwise, Broadcast } from '@phosphor-icons/react';

/**
 * Floating pill navigation bar with deep navy surface, royal blue active states,
 * and teal/amber API connectivity indicator.
 */
export default function Navbar({
  healthState,
  onRefreshHealth,
  activeSection,
  activeForm,
  onOpenForm,
  onNavigate,
  matchCount,
  reportCount,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOnline = healthState.status === 'online';
  const isChecking = healthState.status === 'checking';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    {
      id: 'hero',
      label: 'Overview',
      isActive: activeSection === 'hero' && !activeForm,
      action: () => onNavigate('hero'),
    },
    {
      id: 'lost',
      label: 'Report lost',
      isActive: activeForm === 'lost',
      action: () => onOpenForm('lost'),
    },
    {
      id: 'found',
      label: 'Report found',
      isActive: activeForm === 'found',
      action: () => onOpenForm('found'),
    },
    {
      id: 'matches',
      label: `Matches (${matchCount})`,
      isActive: activeSection === 'matches',
      action: () => onNavigate('potential-matches-section'),
    },
    {
      id: 'reports',
      label: `Reports (${reportCount})`,
      isActive: activeSection === 'reports',
      action: () => onNavigate('submitted-reports-section'),
    },
  ];

  function handleMobileItemClick(itemAction) {
    setMobileOpen(false);
    itemAction();
  }

  return (
    <>
      <header className="fixed top-4 right-0 left-0 z-40 flex justify-center px-4">
        <nav
          aria-label="Primary navigation"
          className="rr-card-glow flex w-full max-w-4xl items-center justify-between gap-4 rounded-2xl border border-[#1C2E4F] bg-[#0C1526]/90 px-4 py-2 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="flex items-center gap-2 rounded-lg px-2 py-1 text-left transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#12203A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#3B82F6]/40 bg-[#2563EB]/20 text-[#22D3EE]">
              <Broadcast size={18} weight="bold" />
            </span>
            <span className="title-4 text-[#F8FAFC]">ReturnRadar</span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                aria-current={item.isActive ? 'page' : undefined}
                className={`button-sm rounded-lg px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] ${
                  item.isActive
                    ? 'bg-[#2563EB] text-white shadow-[0_0_16px_-4px_rgba(37,99,235,0.65)]'
                    : 'text-[#94A3B8] hover:bg-[#12203A] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefreshHealth}
              title="Refresh backend connection status"
              className="caption-4 inline-flex items-center gap-2 rounded-xl border border-[#1C2E4F] bg-[#12203A] px-3 py-2 text-[#CBD5E1] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isChecking
                    ? 'animate-pulse bg-[#F59E0B]'
                    : isOnline
                      ? 'bg-[#14B8A6]'
                      : 'bg-rose-400'
                }`}
              />
              <span className="hidden sm:inline">
                {isChecking
                  ? 'Checking'
                  : isOnline
                    ? 'API online'
                    : 'API offline'}
              </span>
              <ArrowsClockwise
                size={14}
                className={isChecking ? 'animate-spin' : ''}
              />
            </button>

            {/* Animated Hamburger / Close Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#1C2E4F] bg-[#12203A] text-white transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] md:hidden"
            >
              <span
                className={`absolute h-0.5 w-4 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? 'translate-y-0 rotate-45' : '-translate-y-1'
                }`}
              />
              <span
                className={`absolute h-0.5 w-4 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? 'translate-y-0 -rotate-45' : 'translate-y-1'
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-Height Mobile Menu Panel */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-30 flex flex-col justify-center bg-[#060B16]/95 px-6 backdrop-blur-xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          mobileOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
          {navItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileItemClick(item.action)}
              style={{
                transitionDelay: mobileOpen ? `${Math.min(idx * 60, 360)}ms` : '0ms',
              }}
              className={`heading-5 flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-[transform,opacity,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] ${
                mobileOpen
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-6 opacity-0'
              } ${
                item.isActive
                  ? 'border-[#3B82F6]/60 bg-[#2563EB] text-white'
                  : 'border-[#1C2E4F] bg-[#0C1526] text-[#94A3B8] hover:text-white'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
