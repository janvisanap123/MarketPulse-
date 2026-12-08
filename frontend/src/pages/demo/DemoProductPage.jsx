import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download } from 'lucide-react';
import { ACTIVITY_TYPES } from '../../utils/constants';
import { useDemoTracker } from './DemoWebsiteLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

const MODULES = [
  {
    name: 'Tagging & RFID Inventory',
    points: ['Barcode & RFID tray reconciliation', 'Gross/net/diamond weight ledger', 'Automated gold rate sync'],
  },
  {
    name: 'Karigar Job-Work Management',
    points: ['Metal issue & receipt vouchers', 'Wastage & melting loss analytics', 'Order-to-delivery tracking'],
  },
  {
    name: 'Showroom Billing & Schemes',
    points: ['GST-compliant invoices', 'Monthly gold savings schemes', 'Old gold exchange & valuation'],
  },
  {
    name: 'Enterprise Finance & Audit',
    points: ['Multi-branch consolidated P&L', 'Stock valuation by caratage', 'Role-based approval controls'],
  },
];

export function DemoProductPage() {
  const { trackEvent, handleDownloadBrochure, selectedCompanyId } = useDemoTracker();

  useEffect(() => {
    trackEvent({
      eventType: ACTIVITY_TYPES.PRODUCT_VISIT,
      visitedPage: '/demo/product',
      metadata: { pageTitle: 'AuraJewel ERP Product Suite' },
    });
  }, [trackEvent, selectedCompanyId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-2xl)' }}>AuraJewel ERP Product Suite</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            End-to-end ERP modules engineered specifically for the jewellery trade.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button type="button" variant="secondary" onClick={() => handleDownloadBrochure('/demo/product')}>
            <Download size={16} aria-hidden="true" />
            <span>Download Product Brochure</span>
          </Button>
          <Link to="/demo/pricing" className="mp-btn mp-btn--primary mp-btn--md">
            View Pricing Plans
          </Link>
        </div>
      </div>

      <div className="mp-grid-2">
        {MODULES.map((mod) => (
          <Card key={mod.name} title={mod.name}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {mod.points.map((pt) => (
                <li key={pt} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--status-success-text)', flexShrink: 0 }} aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
