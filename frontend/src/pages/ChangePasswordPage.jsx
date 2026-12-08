import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Circle, Lock } from 'lucide-react';
import { authService } from '../services/authService';
import { extractApiError } from '../services/api';
import { getPasswordChecks, validatePassword } from '../utils/validators';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';

export function ChangePasswordPage() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checks = getPasswordChecks(formData.newPassword);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
    if (successMessage) setSuccessMessage('');
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    const newPassErr = validatePassword(formData.newPassword);
    if (newPassErr) {
      errors.newPassword = newPassErr;
    } else if (formData.newPassword === formData.currentPassword) {
      errors.newPassword = 'New password must be different from your current password.';
    }
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const data = await authService.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });
      setSuccessMessage(
        data.message || 'Password updated successfully. Earlier sessions have been invalidated.'
      );
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      const parsed = extractApiError(error, 'Could not change password.');
      setServerError(parsed.message);
      if (parsed.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <PageHeader
        title="Change Password"
        subtitle="Update your password to keep your MarketPulse account secure."
        actions={
          <Link to="/profile" className="mp-btn mp-btn--secondary mp-btn--md">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Profile</span>
          </Link>
        }
      />

      <Card
        title="Security Credentials"
        subtitle="Changing your password rotates your session cookie and invalidates prior sessions."
      >
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
          noValidate
        >
          {serverError && <Alert variant="error">{serverError}</Alert>}
          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          <Input
            label="Current Password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Enter current password"
            required
            leftIcon={<Lock size={16} />}
            value={formData.currentPassword}
            onChange={handleChange}
            error={fieldErrors.currentPassword}
          />

          <div>
            <Input
              label="New Password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Create a strong new password"
              required
              leftIcon={<Lock size={16} />}
              value={formData.newPassword}
              onChange={handleChange}
              error={fieldErrors.newPassword}
            />
            <div className="mp-checklist">
              <span className={`mp-checklist__item ${checks.minLength ? 'mp-checklist__item--met' : ''}`}>
                {checks.minLength ? <Check size={13} /> : <Circle size={13} />}
                <span>At least 8 characters</span>
              </span>
              <span
                className={`mp-checklist__item ${
                  checks.hasLetter && checks.hasNumber ? 'mp-checklist__item--met' : ''
                }`}
              >
                {checks.hasLetter && checks.hasNumber ? <Check size={13} /> : <Circle size={13} />}
                <span>Includes at least one letter and one number</span>
              </span>
            </div>
          </div>

          <Input
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Confirm new password"
            required
            leftIcon={<Lock size={16} />}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={fieldErrors.confirmPassword}
          />

          <div>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              loadingText="Updating password..."
            >
              Update Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
