import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, Download, Gem, RefreshCw, Sparkles } from 'lucide-react';
import { activityService } from '../../services/activityService';
import { extractApiError } from '../../services/api';
import { ACTIVITY_TYPES } from '../../utils/constants';
import { Button } from '../../components/common/Button';

const DemoTrackerContext = createContext(null);

const VISITOR_STORAGE_KEY = 'mp_demo_visitor_id';
const SESSION_STORAGE_KEY = 'mp_demo_session_id';
const COMPANY_STORAGE_KEY = 'mp_demo_company_id';

const generateId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

const getOrCreateStorageValue = (storage, key, prefix) => {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const created = generateId(prefix);
    storage.setItem(key, created);
    return created;
  } catch {
    return generateId(prefix);
  }
};

export function useDemoTracker() {
  return useContext(DemoTrackerContext);
}

export function DemoWebsiteLayout() {
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(() => {
    try {
      return window.localStorage.getItem(COMPANY_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [visitorId] = useState(() =>
    getOrCreateStorageValue(window.localStorage, VISITOR_STORAGE_KEY, 'vis')
  );
  const [sessionId, setSessionId] = useState(() =>
    getOrCreateStorageValue(window.sessionStorage, SESSION_STORAGE_KEY, 'sess')
  );
  const [lastEventStatus, setLastEventStatus] = useState(null);
  const [companyLoadError, setCompanyLoadError] = useState('');

  // Prevents React StrictMode double-mount from firing duplicate network requests
  const dispatchedKeysRef = useRef(new Set());

  useEffect(() => {
    activityService
      .getDemoCompanies()
      .then((res) => {
        const list = res.companies || [];
        setCompanies(list);
        if (!selectedCompanyId && list.length > 0) {
          const firstId = list[0]._id;
          setSelectedCompanyId(firstId);
          try {
            window.localStorage.setItem(COMPANY_STORAGE_KEY, firstId);
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch((error) => {
        const parsed = extractApiError(error, 'Unable to load MarketPulse companies.');
        setCompanyLoadError(parsed.message);
      });
  }, [selectedCompanyId]);

  const handleSelectCompany = (nextId) => {
    setSelectedCompanyId(nextId);
    try {
      window.localStorage.setItem(COMPANY_STORAGE_KEY, nextId);
    } catch {
      // ignore storage errors
    }
  };

  const handleStartNewSession = () => {
    const freshSession = generateId('sess');
    setSessionId(freshSession);
    dispatchedKeysRef.current.clear();
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, freshSession);
    } catch {
      // ignore storage errors
    }
    setLastEventStatus({
      type: 'info',
      text: `Started new visit session (${freshSession}). Visiting a page now records a Repeated Website Visit (+10).`,
    });
  };

  const trackEvent = useCallback(
    async ({ eventType, visitedPage, metadata = {}, createLead = false, skipLocalDedup = false }) => {
      const actor = selectedCompanyId || visitorId;
      const localKey = `${actor}::${sessionId}::${eventType}::${visitedPage}`;

      if (!skipLocalDedup && dispatchedKeysRef.current.has(localKey)) {
        return null;
      }
      dispatchedKeysRef.current.add(localKey);

      try {
        const res = await activityService.recordActivity({
          companyId: selectedCompanyId || undefined,
          visitorId,
          sessionId,
          eventType,
          visitedPage,
          metadata,
          createLead,
        });

        if (res.companyIntent) {
          setCompanies((prev) =>
            prev.map((c) =>
              c._id === selectedCompanyId
                ? {
                    ...c,
                    intentScore: res.companyIntent.intentScore,
                    intentClassification: res.companyIntent.intentClassification,
                  }
                : c
            )
          );
        }

        const scoreLabel = res.companyIntent
          ? `Score: ${res.companyIntent.intentScore} (${res.companyIntent.intentClassification})`
          : 'Visitor recorded';

        setLastEventStatus({
          type: res.duplicate ? 'duplicate' : 'tracked',
          text: res.duplicate
            ? `Duplicate prevented: ${eventType} already scored in session ${sessionId}. (${scoreLabel})`
            : `Tracked: ${eventType}${res.repeatedVisitRecorded ? ' + Repeated Visit (+10)' : ''} · ${scoreLabel}`,
        });

        return res;
      } catch (error) {
        const parsed = extractApiError(error, 'Failed to record activity.');
        setLastEventStatus({ type: 'error', text: parsed.message });
        return null;
      }
    },
    [selectedCompanyId, visitorId, sessionId]
  );

  const handleDownloadBrochure = useCallback(
    async (sourcePage = '/demo') => {
      const brochureContent = [
        'AuraJewel ERP — Product & Pricing Brochure',
        '==========================================',
        'Built for Jewellery Manufacturers, Wholesalers, and Multi-Store Retailers.',
        '',
        'Core Modules:',
        '- HUID & Hallmarking Compliance Tracking',
        '- Karigar Job-Work & Metal Loss Reconciliation',
        '- Multi-Branch Jewellery POS & Barcode Tagging',
        '- GST Billing, Scheme Management & Financial Accounting',
        '',
        'Plans: Starter (INR 18,000/yr) | Growth (INR 45,000/yr) | Enterprise (Custom)',
        'Contact: sales@aurajewelerp.example.com',
      ].join('\n');

      const blob = new Blob([brochureContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AuraJewel-ERP-Brochure.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      await trackEvent({
        eventType: ACTIVITY_TYPES.BROCHURE_DOWNLOAD,
        visitedPage: sourcePage,
        metadata: { fileName: 'AuraJewel-ERP-Brochure.txt' },
      });
    },
    [trackEvent]
  );

  const selectedCompany = companies.find((c) => c._id === selectedCompanyId) || null;

  const contextValue = useMemo(
    () => ({
      selectedCompanyId,
      selectedCompany,
      visitorId,
      sessionId,
      trackEvent,
      handleDownloadBrochure,
    }),
    [selectedCompanyId, selectedCompany, visitorId, sessionId, trackEvent, handleDownloadBrochure]
  );

  return (
    <DemoTrackerContext.Provider value={contextValue}>
      <div className="mp-demo-shell">
        <div className="mp-demo-tracker-bar">
          <div className="mp-demo-tracker-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', fontWeight: 600, color: '#93c5fd' }}>
                <Sparkles size={14} aria-hidden="true" />
                MarketPulse Visitor Simulator
              </span>

              <select
                aria-label="Associate visitor with MarketPulse company"
                className="mp-select"
                style={{ width: '230px', height: '32px', fontSize: 'var(--text-xs)', padding: '0 8px' }}
                value={selectedCompanyId}
                onChange={(e) => handleSelectCompany(e.target.value)}
              >
                <option value="">Anonymous Visitor ({visitorId})</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName} (Score: {c.intentScore ?? 0})
                  </option>
                ))}
              </select>

              <Button type="button" variant="secondary" size="sm" onClick={handleStartNewSession}>
                <RefreshCw size={13} aria-hidden="true" />
                <span>New Session</span>
              </Button>

              <span className="font-mono" style={{ fontSize: '11px', color: '#cbd5e1' }}>
                Session: {sessionId}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {lastEventStatus && (
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor:
                      lastEventStatus.type === 'error'
                        ? 'rgba(220,38,38,0.25)'
                        : lastEventStatus.type === 'duplicate'
                          ? 'rgba(245,158,11,0.22)'
                          : 'rgba(16,185,129,0.22)',
                    color: '#ffffff',
                  }}
                >
                  {lastEventStatus.text}
                </span>
              )}
              {companyLoadError && (
                <span style={{ fontSize: 'var(--text-xs)', color: '#fca5a5' }}>
                  {companyLoadError}
                </span>
              )}
              <Link to="/companies" style={{ color: '#93c5fd', fontSize: 'var(--text-xs)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <ArrowLeft size={13} aria-hidden="true" />
                <span>MarketPulse CRM</span>
              </Link>
            </div>
          </div>
        </div>

        <header className="mp-demo-header">
          <div className="mp-demo-header__inner">
            <Link to="/demo" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-primary)', textDecoration: 'none' }}>
              <span
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-primary-600)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Gem size={18} aria-hidden="true" />
              </span>
              <span>AuraJewel ERP</span>
            </Link>

            <nav className="mp-demo-nav" aria-label="Demo ERP Website Navigation">
              {[
                { to: '/demo', label: 'Home', end: true },
                { to: '/demo/product', label: 'Product' },
                { to: '/demo/pricing', label: 'Pricing' },
                { to: '/demo/about', label: 'About' },
                { to: '/demo/contact', label: 'Contact' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `mp-demo-nav__link ${isActive ? 'mp-demo-nav__link--active' : ''}`.trim()
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleDownloadBrochure('/demo')}
              >
                <Download size={14} aria-hidden="true" />
                <span>Brochure</span>
              </Button>
            </nav>
          </div>
        </header>

        <main className="mp-demo-main">
          <Outlet />
        </main>

        <footer className="mp-demo-footer">
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <span>AuraJewel ERP — Demonstration B2B Software Website for MarketPulse Activity Tracking</span>
            <span>All tracked page views, brochure downloads, and enquiries update MarketPulse intent scores.</span>
          </div>
        </footer>
      </div>
    </DemoTrackerContext.Provider>
  );
}
