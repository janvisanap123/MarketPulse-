import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useDemoTracking } from './DemoLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

const PLANS = [
  {
    name: 'Atelier Workshop',
    price: '₹18,000 / mo',
    features: ['Up to 3 Karigar workshops', '24K/22K Purity Ledger', 'HUID batch tracking'],
  },
  {
    name: 'Showroom Chain Pro',
    price: '₹42,000 / mo',
    features: ['Up to 10 Showrooms', 'RFID tray stock audits', 'Old gold exchange & GST POS'],
  },
  {
    name: 'Enterprise Bullion Suite',
    price: 'Custom Annual',
    features: ['Unlimited branches & refineries', 'Multi-company consolidation', 'Dedicated SLA & API sync'],
  },
];

export default function DemoPricingPage() {
  const { recordEvent, selectedCompanyId } = useDemoTracking();

  useEffect(() => {
    if (selectedCompanyId) {
      recordEvent('pricing_page_visit', '/demo/pricing');
    }
  }, [selectedCompanyId, recordEvent]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Transparent Licensing (+20 Intent Points Tracked)
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-brown-espresso">
          Choose the right AurumERP edition for your group
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card key={plan.name} className="flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-brown-espresso">{plan.name}</h3>
              <p className="mt-2 font-data text-2xl font-bold text-gold-dark">{plan.price}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-brown">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-gold-dark" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/demo/contact" className="mt-6 block">
              <Button variant="primary" className="w-full">
                Request Tailored Demo (+30)
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
