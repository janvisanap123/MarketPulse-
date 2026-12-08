import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Mail, Phone, Plus, RotateCcw, Search, Trash2, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { contactService } from '../services/contactService';
import { companyService } from '../services/companyService';
import { extractApiError } from '../services/api';
import { USER_ROLES } from '../utils/constants';
import { formatDate, getInitials } from '../utils/badgeMaps';
import { validateEmail, validateRequired } from '../utils/validators';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  designation: '',
  companyId: '',
};

export function ContactsPage() {
  const { user } = useAuth();
  const canCreateOrEdit =
    user?.role === USER_ROLES.ADMIN ||
    user?.role === USER_ROLES.SALES_MANAGER ||
    user?.role === USER_ROLES.SALES_REPRESENTATIVE;
  const canDelete =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.SALES_MANAGER;

  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [companyFilter, setCompanyFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    companyService
      .listCompanies({ limit: 100, sortBy: 'companyName', sortOrder: 'asc' })
      .then((res) => setCompanies(res.companies || []))
      .catch(() => {});
  }, []);

  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const params = { page, limit };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (companyFilter) params.companyId = companyFilter;
      const data = await contactService.listContacts(params);
      setContacts(data.contacts || []);
      setPagination(data.pagination || { total: 0, page: 1, limit, totalPages: 1 });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load contacts.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, debouncedSearch, companyFilter]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, companyFilter]);

  const hasActiveFilters = Boolean(search || companyFilter);

  const openCreateModal = () => {
    setEditingContact(null);
    setFormData({
      ...INITIAL_FORM,
      companyId: companyFilter || companies[0]?._id || '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (contact) => {
    setEditingContact(contact);
    setFormData({
      firstName: contact.firstName || '',
      lastName: contact.lastName || '',
      email: contact.email || '',
      phone: contact.phone || '',
      designation: contact.designation || '',
      companyId: contact.companyId?._id || contact.companyId || '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const firstErr = validateRequired(formData.firstName, 'First name');
    if (firstErr) errors.firstName = firstErr;
    const lastErr = validateRequired(formData.lastName, 'Last name');
    if (lastErr) errors.lastName = lastErr;
    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;
    if (!formData.companyId) errors.companyId = 'Please select an associated company.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        designation: formData.designation.trim(),
        companyId: formData.companyId,
      };
      if (editingContact) {
        const res = await contactService.updateContact(editingContact._id, payload);
        setFeedback(res.message || 'Contact updated successfully.');
      } else {
        const res = await contactService.createContact(payload);
        setFeedback(res.message || 'Contact added successfully.');
      }
      setModalOpen(false);
      await fetchContacts();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to save contact.');
      setFormError(parsed.message);
      if (parsed.fieldErrors) setFieldErrors((p) => ({ ...p, ...parsed.fieldErrors }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await contactService.deleteContact(deleteTarget._id);
      setFeedback(res.message || 'Contact deleted successfully.');
      setDeleteTarget(null);
      await fetchContacts();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete contact.');
      setPageError(parsed.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Contacts"
        subtitle="Decision-makers and stakeholders associated with target B2B companies."
        actions={
          canCreateOrEdit ? (
            <Button variant="primary" onClick={openCreateModal}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Contact</span>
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
          <Alert variant="error">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <span>{pageError}</span>
              <Button variant="secondary" size="sm" onClick={fetchContacts}>
                Retry
              </Button>
            </div>
          </Alert>
        </div>
      )}

      <Card>
        <div className="mp-toolbar">
          <div style={{ flex: '1 1 260px', maxWidth: '360px' }}>
            <Input
              label="Search Contacts"
              name="contact-search"
              placeholder="Name, email, or designation..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mp-field" style={{ minWidth: '220px' }}>
            <label htmlFor="contact-company-filter" className="mp-label">
              Filter by Company
            </label>
            <select
              id="contact-company-filter"
              className="mp-select"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.companyName}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="md"
              onClick={() => {
                setSearch('');
                setCompanyFilter('');
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear</span>
            </Button>
          )}
        </div>

        <div className="mp-table-wrap">
          <table className="mp-table">
            <thead>
              <tr>
                <th scope="col">Contact</th>
                <th scope="col">Designation</th>
                <th scope="col">Company</th>
                <th scope="col">Email &amp; Phone</th>
                <th scope="col">Added On</th>
                {(canCreateOrEdit || canDelete) && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                    Loading contacts...
                  </td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 0 }}>
                    <EmptyState
                      icon={Users}
                      title={hasActiveFilters ? 'No contacts match your filters' : 'No contacts added yet'}
                      description={
                        hasActiveFilters
                          ? 'Try clearing your search or selecting another company.'
                          : 'Add key people like CEO, IT Manager, or Procurement Lead to your target accounts.'
                      }
                    />
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => {
                  const fullName = `${contact.firstName} ${contact.lastName}`.trim();
                  return (
                    <tr key={contact._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                          <span className="mp-avatar" aria-hidden="true">
                            {getInitials(fullName)}
                          </span>
                          <span style={{ fontWeight: 600 }}>{fullName}</span>
                        </div>
                      </td>
                      <td>{contact.designation || '—'}</td>
                      <td>
                        {contact.companyId ? (
                          <Link to={`/companies/${contact.companyId._id}`} style={{ fontWeight: 500 }}>
                            {contact.companyId.companyName}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: 'var(--text-sm)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Mail size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                            {contact.email}
                          </span>
                          {contact.phone && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                              <Phone size={12} aria-hidden="true" />
                              {contact.phone}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="tabular-nums" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {formatDate(contact.createdAt)}
                      </td>
                      {(canCreateOrEdit || canDelete) && (
                        <td>
                          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            {canCreateOrEdit && (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openEditModal(contact)}
                                aria-label={`Edit ${fullName}`}
                              >
                                <Edit2 size={14} aria-hidden="true" />
                                <span>Edit</span>
                              </Button>
                            )}
                            {canDelete && (
                              <Button
                                variant="danger-outline"
                                size="sm"
                                onClick={() => setDeleteTarget(contact)}
                                aria-label={`Delete ${fullName}`}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </Button>
                            )}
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

        <Pagination
          page={pagination.page}
          limit={pagination.limit}
          total={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          entityLabel="contacts"
        />
      </Card>

      <Modal
        isOpen={modalOpen}
        title={editingContact ? 'Edit Contact' : 'Add Contact'}
        onClose={() => setModalOpen(false)}
        disableClose={isSubmitting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="mp-contact-form" variant="primary" isLoading={isSubmitting} loadingText="Saving...">
              {editingContact ? 'Save Changes' : 'Add Contact'}
            </Button>
          </>
        }
      >
        <form id="mp-contact-form" onSubmit={handleSaveContact} className="mp-form-grid-2" noValidate>
          {formError && (
            <div className="mp-form-grid-2__full">
              <Alert variant="error">{formError}</Alert>
            </div>
          )}

          <Input
            label="First Name"
            name="firstName"
            required
            value={formData.firstName}
            onChange={(e) => setFormData((p) => ({ ...p, firstName: e.target.value }))}
            error={fieldErrors.firstName}
          />

          <Input
            label="Last Name"
            name="lastName"
            required
            value={formData.lastName}
            onChange={(e) => setFormData((p) => ({ ...p, lastName: e.target.value }))}
            error={fieldErrors.lastName}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
            error={fieldErrors.email}
          />

          <Input
            label="Phone"
            name="phone"
            value={formData.phone}
            onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
          />

          <Input
            label="Designation"
            name="designation"
            placeholder="e.g. CEO, IT Manager"
            value={formData.designation}
            onChange={(e) => setFormData((p) => ({ ...p, designation: e.target.value }))}
          />

          <div className="mp-field">
            <label htmlFor="contact-company-select" className="mp-label">
              Company <span className="mp-label__required">*</span>
            </label>
            <select
              id="contact-company-select"
              className={`mp-select ${fieldErrors.companyId ? 'mp-select--error' : ''}`.trim()}
              value={formData.companyId}
              onChange={(e) => setFormData((p) => ({ ...p, companyId: e.target.value }))}
            >
              <option value="">Select company...</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.companyName}
                </option>
              ))}
            </select>
            {fieldErrors.companyId && <p className="mp-field__error">{fieldErrors.companyId}</p>}
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        size="sm"
        title="Delete Contact"
        onClose={() => setDeleteTarget(null)}
        disableClose={isDeleting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" isLoading={isDeleting} loadingText="Deleting..." onClick={handleConfirmDelete}>
              Delete Contact
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to remove{' '}
          <strong>
            {deleteTarget?.firstName} {deleteTarget?.lastName}
          </strong>
          ?
        </p>
      </Modal>
    </div>
  );
}
