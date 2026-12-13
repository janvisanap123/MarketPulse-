import { useState } from 'react';
import { useDemoTracking } from './DemoLayout';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

export default function DemoContactPage() {
  const { recordEvent, selectedCompanyId } = useDemoTracking();
  const [form, setForm] = useState({
    contactName: '',
    contactEmail: '',
    showrooms: '',
    requirements: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedCompanyId) {
      return setError('Select a demo company in the top bar before submitting.');
    }
    if (!form.contactName.trim() || !form.contactEmail.trim()) {
      return setError('Your name and work email are required.');
    }

    const res = await recordEvent('contact_form_submission', '/demo/contact', form);
    if (!res) {
      return setError('Could not record demo inquiry.');
    }
    setSubmitted(true);
    return undefined;
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card
        title="Schedule an Enterprise AurumERP Walkthrough"
        subtitle="Submitting this form awards +30 high-intent points and notifies MarketPulse sales managers."
      >
        <Alert type="error" message={error} className="mb-4" />
        {submitted ? (
          <Alert
            type="success"
            message="Thank you! Your ERP inquiry was recorded and scored (+30 pts). Sales alerts have been dispatched."
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              placeholder="Siddharth Zaveri"
              required
            />
            <Input
              label="Business Email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="siddharth@zaveriheritage.com"
              required
            />
            <Input
              label="Number of Showrooms / Workshops"
              value={form.showrooms}
              onChange={(e) => setForm({ ...form, showrooms: e.target.value })}
              placeholder="6 showrooms, 2 karigar hubs"
            />
            <div>
              <label className="mp-label">Key Modules Interested In</label>
              <textarea
                rows={4}
                className="mp-input"
                value={form.requirements}
                onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                placeholder="Karigar loss accounting, RFID stock audit, multi-branch billing..."
              />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Submit Demo Inquiry (+30 Intent Score)
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
