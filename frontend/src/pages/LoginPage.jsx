import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { PublicLayout } from '../components/layout/PublicLayout';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { PageLoader } from '../components/common/Loader';
import { validateEmail } from '../utils/validators';
import { extractApiError } from '../services/api';

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return <PageLoader message="Checking authentication..." />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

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
    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;
    if (!formData.password) errors.password = 'Password is required.';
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
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const parsed = extractApiError(error, 'Sign in failed. Please check your credentials.');
      setServerError(parsed.message);
      if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mp-auth-card">
        <div className="mp-auth-card__header">
          <div className="mp-auth-card__mobile-brand">
            <BrandLogo size={28} />
            <span>MarketPulse</span>
          </div>
          <h2 className="mp-auth-card__title">Sign in to MarketPulse</h2>
          <p className="mp-auth-card__subtitle">
            Enter your work email and password to access your workspace.
          </p>
        </div>

        <form className="mp-auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && <Alert variant="error">{serverError}</Alert>}

          <Input
            label="Email Address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            required
            leftIcon={<Mail size={16} />}
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            leftIcon={<Lock size={16} />}
            value={formData.password}
            onChange={handleChange}
            error={fieldErrors.password}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="Signing in..."
          >
            Sign In
          </Button>
        </form>

        <div className="mp-auth-card__footer">
          Don&apos;t have an account? <Link to="/register">Create an account</Link>
          <div style={{ marginTop: '8px', fontSize: 'var(--text-xs)' }}>
            <Link to="/demo">Visit Demo ERP Website</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
