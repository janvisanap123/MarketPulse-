import Card from '../../components/common/Card';

export default function DemoAboutPage() {
  return (
    <div className="space-y-6">
      <Card>
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          About AurumERP
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-brown-espresso">
          Built by chartered bullion accountants and ERP architects.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
          AurumERP serves heritage jewellers across Mumbai, Jaipur, Surat, Coimbatore, and Dubai.
          Every deployment includes data migration from legacy desktop software, RFID hardware
          calibration, and hands-on karigar floor training.
        </p>
      </Card>
    </div>
  );
}
