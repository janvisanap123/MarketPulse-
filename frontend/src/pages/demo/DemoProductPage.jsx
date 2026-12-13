import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Scale, ShieldCheck, Sparkles } from 'lucide-react';
import { useDemoTracking } from './DemoLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const MODULES = [
  {
    icon: Scale,
    title: 'Karat & Fine-Weight Ledger',
    desc: 'Automatic 24K equivalent conversion across 22K, 18K, and 14K alloys with zero reconciliation drift.',
  },
  {
    icon: Layers,
    title: 'Karigar Job-Work & Loss Control',
    desc: 'Track metal issued, diamond assortment, wastage norms, and dust recovery per artisan work order.',
  },
  {
    icon: ShieldCheck,
    title: 'BIS Hallmarking & HUID Compliance',
    desc: 'Batch-level HUID serial tagging, assaying records, and GST e-invoice exports out of the box.',
  },
  {
    icon: Sparkles,
    title: 'Showroom RFID & Live Bullion POS',
    desc: 'Instant tray stock verification, old-gold melt valuation, and multi-branch customer loyalty.',
  },
];

export default function DemoProductPage() {
  const { recordEvent, selectedCompanyId } = useDemoTracking();

  useEffect(() => {
    if (selectedCompanyId) {
      recordEvent('product_page_visit', '/demo/product');
    }
  }, [selectedCompanyId, recordEvent]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Product Architecture (+10 Intent Points Tracked)
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-brown-espresso">
          AurumERP Core Modules for Jewellery Operations
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title}>
              <div className="mb-3 inline-flex rounded-xl bg-cream p-3 text-gold-dark">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-brown-espresso">{m.title}</h3>
              <p className="mt-2 text-sm text-muted">{m.desc}</p>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Link to="/demo/pricing">
          <Button variant="primary">Compare Deployment Plans (+20)</Button>
        </Link>
      </div>
    </div>
  );
}
