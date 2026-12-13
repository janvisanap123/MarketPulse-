import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Download, Gem, RefreshCw, ArrowLeft } from 'lucide-react';
import * as activityService from '../../services/activityService';
import Button from '../../components/common/Button';
import IntentBadge from '../../components/domain/IntentBadge';

const DemoTrackingContext = createContext(null);

export const useDemoTracking = () => useContext(DemoTrackingContext);

const createSessionId = () => `erp-sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function DemoLayout() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    () => sessionStorage.getItem('aurum_demo_company') || ''
  );
  const [sessionId, setSessionId] = useState(() => {
    const existing = sessionStorage.getItem('aurum_demo_session');
    if (existing) return existing;
    const fresh = createSessionId();
    sessionStorage.setItem('aurum_demo_session', fresh);
    return fresh;
  });
  const [lastTrackingNote, setLastTrackingNote] = useState('');
  const [liveScore, setLiveScore] = useState(null);

  useEffect(() => {
    activityService
      .listDemoCompanies()
      .then((list) => {
        setCompanies(list || []);
        if (!selectedCompanyId && list?.length > 0) {
          const firstId = list[0]._id;
          setSelectedCompanyId(firstId);
          sessionStorage.setItem('aurum_demo_company', firstId);
        }
      })
      .catch(() => setCompanies([]));
  }, [selectedCompanyId]);

  const recordEvent = useCallback(
    async (eventType, pageUrl, metadata = {}) => {
      if (!selectedCompanyId || !sessionId) return null;
      try {
        const res = await activityService.trackActivity({
          companyId: selectedCompanyId,
          sessionId,
          eventType,
          pageUrl,
          metadata,
        });
        if (res?.company) {
          setLiveScore({
            score: res.company.intentScore,
            level: res.company.intentLevel,
          });
        }
        setLastTrackingNote(
          res?.duplicate
            ? `Session duplicate blocked for "${eventType}" (score unchanged)`
            : `Recorded "${eventType}" (+${res?.activity?.scoreAwarded || 0} pts)`
        );
        return res;
      } catch (_err) {
        return null;
      }
    },
    [selectedCompanyId, sessionId]
  );

  const handleCompanyChange = (nextId) => {
    setSelectedCompanyId(nextId);
    sessionStorage.setItem('aurum_demo_company', nextId);
    const freshSession = createSessionId();
    setSessionId(freshSession);
    sessionStorage.setItem('aurum_demo_session', freshSession);
    setLiveScore(null);
    setLastTrackingNote('Switched demo visitor company with fresh session.');
  };

  const handleSimulateReturnVisit = async () => {
    const freshSession = createSessionId();
    setSessionId(freshSession);
    sessionStorage.setItem('aurum_demo_session', freshSession);
    await recordEvent('repeated_visit', '/demo', { reason: 'Returning Buyer Session' });
  };

  const handleBrochureDownload = async () => {
    await recordEvent('brochure_download', '/demo/brochure', { asset: 'AurumERP-Suite-Brochure' });
    window.open(activityService.getBrochureDownloadUrl(), '_blank', 'noopener,noreferrer');
  };

  return (
    <DemoTrackingContext.Provider
      value={{
        selectedCompanyId,
        sessionId,
        recordEvent,
        handleBrochureDownload,
        companies,
      }}
    >
      <div className="min-h-screen bg-canvas text-brown-espresso">
        {/* Visitor Session Association Bar */}
        <div className="border-b border-gold/40 bg-brown-espresso px-4 py-2.5 text-xs text-canvas">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 rounded-lg bg-brown px-2.5 py-1 text-gold-light hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                MarketPulse CRM
              </Link>
              <span className="font-semibold text-gold-light">Visitor Session Demo:</span>
              <select
                value={selectedCompanyId}
                onChange={(e) => handleCompanyChange(e.target.value)}
                className="rounded-lg border border-gold/50 bg-brown px-2.5 py-1 text-xs text-white focus:outline-none"
              >
                {companies.length === 0 ? (
                  <option value="">No active companies in database</option>
                ) : (
                  companies.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.location})
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                onClick={handleSimulateReturnVisit}
                disabled={!selectedCompanyId}
                className="inline-flex items-center gap-1 rounded-lg border border-gold/50 px-2.5 py-1 text-gold-light hover:bg-brown disabled:opacity-50"
              >
                <RefreshCw className="h-3 w-3" />
                New Return Visit (+10)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {lastTrackingNote && <span className="text-gold-light/90">{lastTrackingNote}</span>}
              {liveScore && <IntentBadge level={liveScore.level} score={liveScore.score} />}
            </div>
          </div>
        </div>

        {/* Aurum ERP Brand Navbar */}
        <header className="sticky top-0 z-30 border-b border-gold-light/60 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <Link to="/demo" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-white">
                <Gem className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif text-xl font-bold text-brown-espresso">AurumERP</span>
                <span className="ml-2 text-[11px] uppercase tracking-widest text-muted">
                  Jewellery Software
                </span>
              </div>
            </Link>

            <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-brown">
              {[
                ['Home', '/demo', true],
                ['Product', '/demo/product', false],
                ['Pricing', '/demo/pricing', false],
                ['About', '/demo/about', false],
                ['Contact', '/demo/contact', false],
              ].map(([label, to, exact]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={exact}
                  className={({ isActive }) =>
                    isActive ? 'text-gold-dark font-semibold' : 'hover:text-brown-espresso'
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            <Button variant="gold" size="sm" onClick={handleBrochureDownload} disabled={!selectedCompanyId}>
              <Download className="h-4 w-4" />
              Download Brochure (+15)
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </DemoTrackingContext.Provider>
  );
}
