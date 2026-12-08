import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { userService } from '../services/userService';
import { extractApiError } from '../services/api';
import { ROLE_OPTIONS, USER_ROLES } from '../utils/constants';
import { getInitials } from '../utils/badgeMaps';
import { validateEmail, validateName, validatePassword } from '../utils/validators';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { RoleBadge, StatusBadge } from '../components/common/StatusBadge';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: USER_ROLES.SALES_REPRESENTATIVE,
  isActive: true,
};

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === USER_ROLES.ADMIN;

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (roleFilter) params.role = roleFilter;
      const data = await userService.listUsers(params);
      setUsers(data.users || []);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load users.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData(INITIAL_FORM);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (targetUser) => {
    setEditingUser(targetUser);
    setFormData({
      name: targetUser.name || '',
      email: targetUser.email || '',
      password: '',
      role: targetUser.role || USER_ROLES.SALES_REPRESENTATIVE,
      isActive: Boolean(targetUser.isActive),
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const validateModalForm = () => {
    const errors = {};
    const nameErr = validateName(formData.name);
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;

    if (!editingUser) {
      const passErr = validatePassword(formData.password);
      if (passErr) errors.password = passErr;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validateModalForm()) return;

    setIsSubmitting(true);
    try {
      if (editingUser) {
        const res = await userService.updateUser(editingUser.id, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          role: formData.role,
          isActive: formData.isActive,
        });
        setFeedback(res.message || 'User updated successfully.');
      } else {
        const res = await userService.createUser({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
        });
        setFeedback(res.message || 'User created successfully.');
      }
      setModalOpen(false);
      await fetchUsers();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to save user.');
      setFormError(parsed.message);
      if (parsed.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await userService.deleteUser(deleteTarget.id);
      setFeedback(res.message || 'User deleted successfully.');
      setDeleteTarget(null);
      await fetchUsers();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete user.');
      setPageError(parsed.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={
          isAdmin
            ? 'Manage platform team members, account status, and role permissions.'
            : 'Read-only directory of your sales team.'
        }
        actions={
          isAdmin ? (
            <Button variant="primary" onClick={openCreateModal}>
              <Plus size={16} aria-hidden="true" />
              <span>Create User</span>
            </Button>
          ) : null
        }
      />

      {feedback && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert variant="success">{feedback}</Alert>
        </div>
      )}

      {pageError && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert variant="error">{pageError}</Alert>
        </div>
      )}

      <Card>
        <div
          style={{
            display: 'flex',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-5)',
            alignItems: 'flex-end',
          }}
        >
          <div style={{ flex: '1 1 260px', maxWidth: '360px' }}>
            <Input
              label="Search Team"
              name="search"
              placeholder="Search by name or email..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {isAdmin && (
            <div className="mp-field" style={{ minWidth: '200px' }}>
              <label htmlFor="role-filter" className="mp-label">
                Filter by Role
              </label>
              <select
                id="role-filter"
                className="mp-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="">All Roles</option>
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mp-table-wrap">
          <table className="mp-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Created</th>
                {isAdmin && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No matching user accounts found.
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isSelf = item.id === currentUser?.id;
                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                          <span className="mp-avatar" aria-hidden="true">
                            {getInitials(item.name)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 600 }}>
                              {item.name}{' '}
                              {isSelf && (
                                <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                                  (You)
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                              {item.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <RoleBadge role={item.role} />
                      </td>
                      <td>
                        <StatusBadge variant={item.isActive ? 'success' : 'neutral'}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </StatusBadge>
                      </td>
                      <td className="tabular-nums" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openEditModal(item)}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Edit2 size={14} aria-hidden="true" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="danger-outline"
                              size="sm"
                              disabled={isSelf}
                              title={isSelf ? 'You cannot delete your own account' : 'Delete user'}
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        title={editingUser ? 'Edit User Account' : 'Create New User'}
        onClose={() => setModalOpen(false)}
        disableClose={isSubmitting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="mp-user-form"
              variant="primary"
              isLoading={isSubmitting}
              loadingText="Saving..."
            >
              {editingUser ? 'Save Changes' : 'Create User'}
            </Button>
          </>
        }
      >
        <form
          id="mp-user-form"
          onSubmit={handleSaveUser}
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
          noValidate
        >
          {formError && <Alert variant="error">{formError}</Alert>}

          <Input
            label="Full Name"
            name="name"
            required
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            error={fieldErrors.name}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            error={fieldErrors.email}
          />

          {!editingUser && (
            <Input
              label="Temporary Password"
              name="password"
              type="password"
              required
              hint="Minimum 8 characters with at least one letter and one number."
              value={formData.password}
              onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
              error={fieldErrors.password}
            />
          )}

          <div className="mp-field">
            <label htmlFor="modal-user-role" className="mp-label">
              Role
            </label>
            <select
              id="modal-user-role"
              className="mp-select"
              value={formData.role}
              disabled={editingUser?.id === currentUser?.id}
              onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {editingUser && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <input
                type="checkbox"
                checked={formData.isActive}
                disabled={editingUser.id === currentUser?.id}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
              />
              <span>Account is active</span>
            </label>
          )}
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Delete User Account"
        onClose={() => setDeleteTarget(null)}
        disableClose={isDeleting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={isDeleting}
              loadingText="Deleting..."
              onClick={handleConfirmDelete}
            >
              Delete User
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to permanently remove <strong>{deleteTarget?.name}</strong> (
          {deleteTarget?.email})? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
