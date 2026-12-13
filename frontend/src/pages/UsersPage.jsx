import { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import * as userService from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS, ROLES } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';
import { isValidEmail, validatePassword } from '../utils/validators';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import Badge from '../components/common/Badge';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: ROLES.SALES_REP,
  phone: '',
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === ROLES.ADMIN;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.listUsers({ limit: 100 });
      setUsers(res.users || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load team members.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !isValidEmail(form.email)) {
      setFormError('Valid name and email are required.');
      return;
    }
    const passErr = validatePassword(form.password);
    if (passErr) return setFormError(passErr);

    setSaving(true);
    try {
      await userService.createUser(form);
      setModalOpen(false);
      setForm(EMPTY_FORM);
      loadUsers();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to create team user.'));
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateUser = async (id, updates) => {
    setError('');
    try {
      await userService.updateUser(id, updates);
      loadUsers();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update user permissions.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">
            Team &amp; Role Governance
          </h2>
          <p className="text-sm text-muted">
            {isAdmin
              ? 'Create workspace members and govern RBAC permissions across all four roles.'
              : 'View active sales representatives in your reporting scope.'}
          </p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4 text-gold" />
            Add Team Member
          </Button>
        )}
      </div>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Loading team directory..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                  <th className="pb-3 pr-4">Member</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Status</th>
                  {isAdmin && <th className="pb-3 text-right">Account Control</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-cream">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-canvas/60">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-brown-espresso">{u.name}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      {isAdmin && u._id !== currentUser._id ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleUpdateUser(u._id, { role: e.target.value })}
                          className="mp-input max-w-[200px] py-1 text-xs"
                        >
                          {Object.entries(ROLE_LABELS).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone="gold">{ROLE_LABELS[u.role] || u.role}</Badge>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge tone={u.isActive ? 'success' : 'danger'}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 text-right">
                        {u._id !== currentUser._id ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateUser(u._id, { isActive: !u.isActive })}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" /> Current Admin
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Team User">
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Work Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="Temporary Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Minimum 8 characters"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Assigned Role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
