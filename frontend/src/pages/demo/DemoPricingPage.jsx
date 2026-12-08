import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, Download } from 'lucide-react';
import { ACTIVITY_TYPES } from '../../utils/constants';
import { useDemoTracker } from './DemoWebsiteLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

const PLANS = [
  {
    name: 'Starter Showroom',
    price: '₹18,000 / year',
    desc: 'For single-store jewellery boutiques starting digital inventory.',
    features: ['1 Showroom Branch', 'Barcode Tagging & POS', 'BIS HUID Ledger', 'Email Support'],
  },
  {
    name: 'Growth Multi-Branch',
    price: '₹45,000 / year',
    desc: 'For growing jewellery retailers & wholesalers with karigar workflows.',
    features: ['Up to 5 Branches', 'Karigar Job-Work Module', 'Gold Savings Schemes', 'Priority Support'],
    featured: true,
  },
  {
    name: 'Enterprise Jewellery ERP',
    price: 'Custom Quote',
    desc: 'For large manufacturers and multi-city jewellery chains.',
    features: ['Unlimited Branches', 'RFID & Tray Auditing', 'Custom Accounting Sync', 'Dedicated Onboarding'],
  },
];

export function DemoPricingPage() {
  const { trackEvent, handleDownloadBrochure, selectedCompanyId } = useDemoTracker();

  useEffect(() => {
    trackEvent({
      eventType: ACTIVITY_TYPES.PRICING_VISIT,
      visitedPage: '/demo/pricing',
      metadata: { planViewed: 'Enterprise Jewellery ERP' },
    });
  }, [trackEvent, selectedCompanyId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-2xl)' }}>Transparent Jewellery ERP Pricing</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Flexible annual subscriptions tailored to your showroom count and manufacturing volume.
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={() => handleDownloadBrochure('/demo/pricing')}>
          <Download size={16} aria-hidden="true" />
          <span>Download Pricing Brochure</span>
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-6)' }}>
        {PLANS.map((plan) => (
          <Card key={plan.name}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{plan.name}</div>
                <div className="tabular-nums" style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-primary-600)', marginTop: '6px' }}>
                  {plan.price}
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  {plan.desc}
                </p>
              </div>

              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-sm)' }}>
                    <Check size={15} style={{ color: 'var(--status-success-text)' }} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/demo/contact"
                className={`mp-btn mp-btn--md mp-btn--full ${plan.featured ? 'mp-btn--primary' : 'mp-btn--secondary'}`}
              >
                Request Custom Quote
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
