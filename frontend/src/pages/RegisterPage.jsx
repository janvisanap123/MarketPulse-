import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Check, Circle, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../components/layout/PublicLayout';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { PageLoader } from '../components/common/Loader';
import { getPasswordChecks, validateEmail, validateName, validatePassword } from '../utils/validators';
import { extractApiError } from '../services/api';

export function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return <PageLoader message="Checking authentication..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const passwordChecks = getPasswordChecks(formData.password);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validateForm = () => {
    const errors = {};
    const nameErr = validateName(formData.name);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;

    const passErr = validatePassword(formData.password);
    if (passErr) errors.password = passErr;

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const parsed = extractApiError(error, 'Registration failed. Please review your details.');
      setServerError(parsed.message);
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mp-auth-card" style={{ maxWidth: '470px' }}>
        <div className="mp-auth-card__header">
          <div className="mp-auth-card__mobile-brand">
            <BrandLogo size={28} />
            <span>MarketPulse</span>
          </div>
          <h2 className="mp-auth-card__title">Create your MarketPulse account</h2>
          <p className="mp-auth-card__subtitle">
            Register to access your role-governed B2B intelligence workspace.
          </p>
        </div>

        <form className="mp-auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && <Alert variant="error">{serverError}</Alert>}

          <Input
            label="Full Name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Rahul Sharma"
            required
            leftIcon={<User size={16} />}
            value={formData.name}
            onChange={handleChange}
            error={fieldErrors.name}
          />

          <Input
            label="Work Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="rahul@company.com"
            required
            leftIcon={<Mail size={16} />}
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
          />

          <div>
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              required
              leftIcon={<Lock size={16} />}
              value={formData.password}
              onChange={handleChange}
              error={fieldErrors.password}
            />
            <div className="mp-checklist" aria-label="Password requirements">
              <span
                className={`mp-checklist__item ${
                  passwordChecks.minLength ? 'mp-checklist__item--met' : ''
                }`}
              >
                {passwordChecks.minLength ? <Check size={13} /> : <Circle size={13} />}
                <span>At least 8 characters</span>
              </span>
              <span
                className={`mp-checklist__item ${
                  passwordChecks.hasLetter && passwordChecks.hasNumber ? 'mp-checklist__item--met' : ''
                }`}
              >
                {passwordChecks.hasLetter && passwordChecks.hasNumber ? (
                  <Check size={13} />
                ) : (
                  <Circle size={13} />
                )}
                <span>Includes at least one letter and one number</span>
              </span>
            </div>
          </div>

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            required
            leftIcon={<Lock size={16} />}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={fieldErrors.confirmPassword}
          />

          <Alert variant="info">
            Self-registered accounts are provisioned with the{' '}
            <strong>Sales Representative</strong> role. Administrators can assign elevated roles
            under User Management.
          </Alert>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="Creating account..."
          >
            Create Account
          </Button>
        </form>

        <div className="mp-auth-card__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </PublicLayout>
  );
}
