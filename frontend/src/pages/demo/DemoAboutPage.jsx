import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';

export function DemoAboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div>
        <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-2xl)' }}>About AuraJewel ERP</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '720px' }}>
          AuraJewel ERP is built for jewellery manufacturers, bullion wholesalers, and multi-store
          retailers seeking precision weight reconciliation, compliance, and customer retention.
        </p>
      </div>

      <div className="mp-grid-2">
        <Card title="Built for the Jewellery Ecosystem">
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Generic retail ERPs fail to model purity conversions (24K/22K/18K), stone weight
            deductions, karigar wastage allowances, and BIS HUID traceability. AuraJewel models
            every gram from bullion procurement to final showroom sale.
          </p>
        </Card>
        <Card title="Connected to MarketPulse Intelligence">
          <p style={{ margin: '0 0 14px', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            This demonstration site streams visitor page views, brochure downloads, and contact
            enquiries to the MarketPulse backend so sales teams can quantify buying intent in real time.
          </p>
          <Link to="/demo/contact" className="mp-btn mp-btn--primary mp-btn--sm">
            Book a Live Demo
          </Link>
        </Card>
      </div>
    </div>
  );
}
