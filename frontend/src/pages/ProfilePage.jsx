import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import * as authService from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!name.trim()) {
      return setError('Name is required.');
    }

    setSaving(true);
    try {
      const updated = await authService.updateProfile({ name, phone });
      setUser(updated);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card
        title="Profile Settings"
        subtitle={`Role: ${ROLE_LABELS[user?.role] || user?.role}`}
        action={
          <Link to="/change-password">
            <Button variant="outline" size="sm">
              <KeyRound className="h-3.5 w-3.5" />
              Change Password
            </Button>
          </Link>
        }
      >
        <Alert type="error" message={error} className="mb-4" />
        <Alert type="success" message={success} className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Email Address" value={user?.email || ''} disabled />
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
