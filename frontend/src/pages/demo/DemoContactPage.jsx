import { useState } from 'react';
import { Send } from 'lucide-react';
import { ACTIVITY_TYPES } from '../../utils/constants';
import { validateEmail, validateRequired } from '../../utils/validators';
import { useDemoTracker } from './DemoWebsiteLayout';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';

export function DemoContactPage() {
  const { trackEvent, selectedCompany } = useDemoTracker();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    message: '',
    createLead: true,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessInfo('');
    setSubmitError('');

    const nextErrors = {};
    const nameErr = validateRequired(formData.name, 'Your name');
    if (nameErr) nextErrors.name = nameErr;
    const emailErr = validateEmail(formData.email);
    if (emailErr) nextErrors.email = emailErr;
    const msgErr = validateRequired(formData.message, 'Enquiry message');
    if (msgErr) nextErrors.message = msgErr;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await trackEvent({
        eventType: ACTIVITY_TYPES.CONTACT_SUBMISSION,
        visitedPage: '/demo/contact',
        createLead: formData.createLead,
        metadata: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          designation: formData.designation.trim(),
          message: formData.message.trim(),
        },
      });

      if (!res) {
        setSubmitError('Unable to submit enquiry. Please check backend connectivity.');
      } else if (res.duplicate) {
        setSuccessInfo(
          'Your enquiry was already recorded in this session (duplicate scoring prevented). Start a new session in the top bar to simulate another visit.'
        );
      } else {
        setSuccessInfo(
          `Enquiry submitted! MarketPulse recorded Contact Form Submission (+30 pts)${res.createdLead ? ' and automatically created a new Lead' : ''}.`
        );
        setFormData({
          name: '',
          email: '',
          phone: '',
          designation: '',
          message: '',
          createLead: true,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <Card
        title="Request an AuraJewel ERP Demo"
        subtitle={
          selectedCompany
            ? `Submitting enquiry on behalf of: ${selectedCompany.companyName}`
            : 'Select a company in the top bar to link this enquiry directly to a MarketPulse account.'
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} noValidate>
          {successInfo && <Alert variant="success">{successInfo}</Alert>}
          {submitError && <Alert variant="error">{submitError}</Alert>}

          <div className="mp-form-grid-2">
            <Input
              label="Full Name"
              name="name"
              required
              placeholder="e.g. Rahul Sharma"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
            <Input
              label="Work Email"
              name="email"
              type="email"
              required
              placeholder="rahul@abcjewellery.com"
              value={formData.email}
              onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
              error={errors.email}
            />
            <Input
              label="Phone Number"
              name="phone"
              placeholder="+91-9876543210"
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
            />
            <Input
              label="Designation"
              name="designation"
              placeholder="CEO / IT Manager"
              value={formData.designation}
              onChange={(e) => setFormData((p) => ({ ...p, designation: e.target.value }))}
            />
          </div>

          <div className="mp-field">
            <label htmlFor="demo-enquiry-message" className="mp-label">
              Requirements / Message <span className="mp-label__required">*</span>
            </label>
            <textarea
              id="demo-enquiry-message"
              className={`mp-textarea ${errors.message ? 'mp-textarea--error' : ''}`.trim()}
              placeholder="Tell us about your showrooms, karigar count, or ERP requirements..."
              value={formData.message}
              onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
            />
            {errors.message && <p className="mp-field__error">{errors.message}</p>}
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: 'var(--text-sm)' }}>
            <input
              type="checkbox"
              checked={formData.createLead}
              onChange={(e) => setFormData((p) => ({ ...p, createLead: e.target.checked }))}
            />
            <span>Automatically create a Sales Lead in MarketPulse on enquiry submission</span>
          </label>

          <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} loadingText="Submitting...">
            <Send size={16} aria-hidden="true" />
            <span>Submit Enquiry (+30 Intent)</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
