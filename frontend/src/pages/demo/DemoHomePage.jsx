import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Layers, ShieldCheck, Store } from 'lucide-react';
import { ACTIVITY_TYPES } from '../../utils/constants';
import { useDemoTracker } from './DemoWebsiteLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

export function DemoHomePage() {
  const { trackEvent, handleDownloadBrochure, selectedCompanyId } = useDemoTracker();

  useEffect(() => {
    trackEvent({
      eventType: ACTIVITY_TYPES.HOMEPAGE_VISIT,
      visitedPage: '/demo',
      metadata: { pageTitle: 'AuraJewel ERP Homepage' },
    });
  }, [trackEvent, selectedCompanyId]);

  return (
    <div>
      <section className="mp-demo-hero">
        <div style={{ maxWidth: '680px' }}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#93c5fd', marginBottom: '10px' }}>
            Jewellery ERP Software · Built for Modern Jewellers
          </div>
          <h1 style={{ margin: '0 0 14px', fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.15 }}>
            Run Every Showroom, Karigar Workshop, and Hallmarked Inventory on One ERP
          </h1>
          <p style={{ margin: '0 0 24px', color: '#cbd5e1', fontSize: 'var(--text-md)' }}>
            AuraJewel ERP helps jewellery manufacturers, wholesalers, and retail chains automate
            weight-wise inventory, HUID tracking, billing, and multi-branch accounting.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/demo/pricing" className="mp-btn mp-btn--primary mp-btn--lg">
              <span>Explore Pricing</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => handleDownloadBrochure('/demo')}
            >
              <Download size={16} aria-hidden="true" />
              <span>Download Brochure (+15 Intent)</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="mp-grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        <Card title="HUID & Metal Purity Tracking">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            <ShieldCheck size={20} style={{ color: 'var(--color-primary-600)', flexShrink: 0 }} aria-hidden="true" />
            <span>Track gross weight, net weight, stone carats, and BIS hallmark HUIDs across every piece.</span>
          </div>
        </Card>
        <Card title="Karigar & Manufacturing Workflow">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            <Layers size={20} style={{ color: 'var(--color-secondary-600)', flexShrink: 0 }} aria-hidden="true" />
            <span>Issue raw gold and diamonds to karigars, monitor wastage allowances, and reconcile finished ornaments.</span>
          </div>
        </Card>
        <Card title="Multi-Branch Retail POS">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            <Store size={20} style={{ color: 'var(--color-accent-500)', flexShrink: 0 }} aria-hidden="true" />
            <span>Fast barcode billing, old-gold exchange valuation, and real-time showroom stock visibility.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
