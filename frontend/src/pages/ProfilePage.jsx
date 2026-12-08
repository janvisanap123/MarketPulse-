import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { extractApiError } from '../services/api';
import { validateEmail, validateName } from '../utils/validators';
import { getInitials } from '../utils/badgeMaps';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { RoleBadge, StatusBadge } from '../components/common/StatusBadge';

export function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (serverError) setServerError('');
    if (successMessage) setSuccessMessage('');
  };

  const validateForm = () => {
    const errors = {};
    const nameErr = validateName(formData.name);
    if (nameErr) errors.name = nameErr;
    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;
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
      const data = await authService.updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
      });
      if (data.user) {
        updateUserState(data.user);
      }
      setSuccessMessage(data.message || 'Profile updated successfully.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update profile.');
      setServerError(parsed.message);
      if (parsed.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div style={{ maxWidth: '920px' }}>
      <PageHeader
        title="My Profile"
        subtitle="Review your account details and update permitted profile information."
        actions={
          <Link to="/change-password" className="mp-btn mp-btn--secondary mp-btn--md">
            <KeyRound size={16} aria-hidden="true" />
            <span>Change Password</span>
          </Link>
        }
      />

      <Card className="mp-mb-6">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-5)',
            flexWrap: 'wrap',
          }}
        >
          <div className="mp-avatar mp-avatar--lg" aria-hidden="true">
            {getInitials(user?.name)}
          </div>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: 'var(--text-xl)' }}>{user?.name}</h2>
              <RoleBadge role={user?.role} />
              <StatusBadge variant={user?.isActive ? 'success' : 'neutral'}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </StatusBadge>
            </div>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              {user?.email} · Member since {memberSince}
            </p>
          </div>
        </div>
      </Card>

      <div style={{ marginTop: 'var(--space-6)' }}>
        <Card
          title="Profile Information"
          subtitle="Role assignments are managed strictly by administrators."
        >
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: '520px' }}
            noValidate
          >
            {serverError && <Alert variant="error">{serverError}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            <Input
              label="Full Name"
              name="name"
              type="text"
              required
              leftIcon={<User size={16} />}
              value={formData.name}
              onChange={handleChange}
              error={fieldErrors.name}
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              leftIcon={<Mail size={16} />}
              value={formData.email}
              onChange={handleChange}
              error={fieldErrors.email}
            />

            <div>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                loadingText="Saving changes..."
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
