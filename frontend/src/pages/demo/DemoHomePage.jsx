import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, ShieldCheck } from 'lucide-react';
import { useDemoTracking } from './DemoLayout';
import Button from '../../components/common/Button';

export default function DemoHomePage() {
  const { recordEvent, handleBrochureDownload, selectedCompanyId } = useDemoTracking();

  useEffect(() => {
    if (selectedCompanyId) {
      recordEvent('homepage_visit', '/demo');
    }
  }, [selectedCompanyId, recordEvent]);

  return (
    <div className="space-y-12">
      <div className="mp-card overflow-hidden bg-gradient-to-br from-white via-canvas to-cream p-8 sm:p-12">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-dark">
            <ShieldCheck className="h-3.5 w-3.5" />
            AurumERP Flagship Suite (+5 Homepage Visit Tracked)
          </span>
          <h1 className="mt-4 font-serif text-4xl font-bold text-brown-espresso sm:text-5xl">
            Precision ERP engineered for fine jewellery manufacturers &amp; showrooms.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Unify karat-level bullion accounting, karigar job-work issue/receipt, HUID hallmarking
            registers, RFID tray audits, and live gold-rate POS billing inside one audit-proof
            system.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/demo/product">
              <Button variant="primary">
                Explore ERP Modules (+10)
                <ArrowRight className="h-4 w-4 text-gold" />
              </Button>
            </Link>
            <Link to="/demo/pricing">
              <Button variant="outline">View Enterprise Pricing (+20)</Button>
            </Link>
            <Button variant="gold" onClick={handleBrochureDownload}>
              <Download className="h-4 w-4" />
              Download Brochure (+15)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
