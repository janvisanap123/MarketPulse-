import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit2,
  Eye,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { leadService } from '../services/leadService';
import { companyService } from '../services/companyService';
import { contactService } from '../services/contactService';
import { userService } from '../services/userService';
import { extractApiError } from '../services/api';
import { LEAD_STATUSES, USER_ROLES } from '../utils/constants';
import { formatCurrency, formatDate, getLeadStatusBadgeProps } from '../utils/badgeMaps';
import { validateNonNegativeNumber, validateRequired } from '../utils/validators';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';

const INITIAL_FORM = {
  title: '',
  companyId: '',
  contactId: '',
  assignedTo: '',
  status: 'New',
  estimatedValue: '',
  followUpDate: '',
  initialNote: '',
};

export function LeadsPage() {
  const { user } = useAuth();
  const isManagerOrAdmin =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.SALES_MANAGER;
  const canCreateOrEdit =
    isManagerOrAdmin || user?.role === USER_ROLES.SALES_REPRESENTATIVE;

  const [viewMode, setViewMode] = useState('table');
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [companies, setCompanies] = useState([]);
  const [companyContacts, setCompanyContacts] = useState([]);
  const [salesUsers, setSalesUsers] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState('');
  const [assignedFilter, setAssignedFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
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

    if (isManagerOrAdmin) {
      userService
        .listUsers()
        .then((res) => setSalesUsers(res.users || []))
        .catch(() => {});
    }
  }, [isManagerOrAdmin]);

  useEffect(() => {
    if (!formData.companyId) {
      setCompanyContacts([]);
      return;
    }
    contactService
      .listContacts({ companyId: formData.companyId, limit: 100 })
      .then((res) => setCompanyContacts(res.contacts || []))
      .catch(() => setCompanyContacts([]));
  }, [formData.companyId]);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const params = {
        page: viewMode === 'board' ? 1 : page,
        limit: viewMode === 'board' ? 100 : limit,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusFilter) params.status = statusFilter;
      if (assignedFilter && isManagerOrAdmin) params.assignedTo = assignedFilter;

      const data = await leadService.listLeads(params);
      setLeads(data.leads || []);
      setPagination(data.pagination || { total: 0, page: 1, limit, totalPages: 1 });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load leads.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, viewMode, debouncedSearch, statusFilter, assignedFilter, isManagerOrAdmin]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, assignedFilter]);

  const hasActiveFilters = Boolean(search || statusFilter || assignedFilter);

  const openCreateModal = () => {
    setEditingLead(null);
    setFormData({
      ...INITIAL_FORM,
      companyId: companies[0]?._id || '',
      assignedTo: user?.role === USER_ROLES.SALES_REPRESENTATIVE ? user.id : '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({
      title: lead.title || '',
      companyId: lead.companyId?._id || lead.companyId || '',
      contactId: lead.contactId?._id || lead.contactId || '',
      assignedTo: lead.assignedTo?._id || lead.assignedTo || '',
      status: lead.status || 'New',
      estimatedValue: lead.estimatedValue ?? '',
      followUpDate: lead.followUpDate ? String(lead.followUpDate).slice(0, 10) : '',
      initialNote: '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const titleErr = validateRequired(formData.title, 'Lead title');
    if (titleErr) errors.title = titleErr;
    if (!formData.companyId) errors.companyId = 'Please select a company.';
    const valErr = validateNonNegativeNumber(formData.estimatedValue, 'Estimated value');
    if (valErr) errors.estimatedValue = valErr;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        companyId: formData.companyId,
        contactId: formData.contactId || null,
        status: formData.status,
        estimatedValue: formData.estimatedValue === '' ? 0 : Number(formData.estimatedValue),
        followUpDate: formData.followUpDate || null,
      };
      if (isManagerOrAdmin) {
        payload.assignedTo = formData.assignedTo || null;
      }
      if (!editingLead && formData.initialNote.trim()) {
        payload.initialNote = formData.initialNote.trim();
      }

      if (editingLead) {
        const res = await leadService.updateLead(editingLead._id, payload);
        setFeedback(res.message || 'Lead updated successfully.');
      } else {
        const res = await leadService.createLead(payload);
        setFeedback(res.message || 'Lead created successfully.');
      }
      setModalOpen(false);
      await fetchLeads();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to save lead.');
      setFormError(parsed.message);
      if (parsed.fieldErrors) setFieldErrors((p) => ({ ...p, ...parsed.fieldErrors }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (leadId, nextStatus) => {
    try {
      await leadService.updateLead(leadId, { status: nextStatus });
      setFeedback(`Lead status updated to ${nextStatus}.`);
      await fetchLeads();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update lead status.');
      setPageError(parsed.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await leadService.deleteLead(deleteTarget._id);
      setFeedback(res.message || 'Lead deleted successfully.');
      setDeleteTarget(null);
      await fetchLeads();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete lead.');
      setPageError(parsed.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Leads & Sales Pipeline"
        subtitle="Track B2B opportunities from initial enquiry through qualification and conversion."
        actions={
          <>
            <div style={{ display: 'inline-flex', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)', overflow: 'hidden' }}>
              <button
                type="button"
                className={`mp-btn mp-btn--sm ${viewMode === 'table' ? 'mp-btn--primary' : 'mp-btn--ghost'}`}
                style={{ borderRadius: 0 }}
                onClick={() => setViewMode('table')}
              >
                <List size={15} aria-hidden="true" />
                <span>Table</span>
              </button>
              <button
                type="button"
                className={`mp-btn mp-btn--sm ${viewMode === 'board' ? 'mp-btn--primary' : 'mp-btn--ghost'}`}
                style={{ borderRadius: 0 }}
                onClick={() => setViewMode('board')}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                <span>Pipeline</span>
              </button>
            </div>

            {canCreateOrEdit && (
              <Button variant="primary" onClick={openCreateModal}>
                <Plus size={16} aria-hidden="true" />
                <span>Create Lead</span>
              </Button>
            )}
          </>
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
              <Button variant="secondary" size="sm" onClick={fetchLeads}>
                Retry
              </Button>
            </div>
          </Alert>
        </div>
      )}

      <Card>
        <div className="mp-toolbar">
          <div style={{ flex: '1 1 240px', maxWidth: '340px' }}>
            <Input
              label="Search Leads"
              name="lead-search"
              placeholder="Search lead title or company..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mp-field" style={{ minWidth: '170px' }}>
            <label htmlFor="lead-status-filter" className="mp-label">
              Stage
            </label>
            <select
              id="lead-status-filter"
              className="mp-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Stages</option>
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {isManagerOrAdmin && (
            <div className="mp-field" style={{ minWidth: '200px' }}>
              <label htmlFor="lead-rep-filter" className="mp-label">
                Assigned Representative
              </label>
              <select
                id="lead-rep-filter"
                className="mp-select"
                value={assignedFilter}
                onChange={(e) => setAssignedFilter(e.target.value)}
              >
                <option value="">All Team Members</option>
                {salesUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="md"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setAssignedFilter('');
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear</span>
            </Button>
          )}
        </div>

        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading leads...
          </div>
        ) : leads.length === 0 ? (
          <EmptyState
            icon={Target}
            title={hasActiveFilters ? 'No leads match your filters' : 'No leads in pipeline yet'}
            description={
              hasActiveFilters
                ? 'Try changing the stage, representative filter, or search term.'
                : 'Create a sales lead linked to a company and contact to begin tracking conversion.'
            }
          />
        ) : viewMode === 'table' ? (
          <>
            <div className="mp-table-wrap">
              <table className="mp-table">
                <thead>
                  <tr>
                    <th scope="col">Lead / Opportunity</th>
                    <th scope="col">Company &amp; Contact</th>
                    <th scope="col">Stage</th>
                    <th scope="col">Estimated Value</th>
                    <th scope="col">Follow-Up</th>
                    <th scope="col">Assigned Rep</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => {
                    const badge = getLeadStatusBadgeProps(lead.status);
                    return (
                      <tr key={lead._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            <Link to={`/leads/${lead._id}`}>{lead.title}</Link>
                          </div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {lead.notes?.length || 0} note{lead.notes?.length === 1 ? '' : 's'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500 }}>
                            {lead.companyId ? (
                              <Link to={`/companies/${lead.companyId._id}`}>
                                {lead.companyId.companyName}
                              </Link>
                            ) : (
                              '—'
                            )}
                          </div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {lead.contactId
                              ? `${lead.contactId.firstName} ${lead.contactId.lastName}`
                              : 'No contact linked'}
                          </div>
                        </td>
                        <td>
                          {canCreateOrEdit ? (
                            <select
                              aria-label={`Change status for ${lead.title}`}
                              className="mp-select"
                              style={{ height: '32px', width: '140px', padding: '0 8px', fontSize: 'var(--text-xs)' }}
                              value={lead.status}
                              onChange={(e) => handleQuickStatusChange(lead._id, e.target.value)}
                            >
                              {LEAD_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
                          )}
                        </td>
                        <td className="tabular-nums" style={{ fontWeight: 500 }}>
                          {lead.estimatedValue ? formatCurrency(lead.estimatedValue) : '—'}
                        </td>
                        <td className="tabular-nums" style={{ fontSize: 'var(--text-sm)' }}>
                          {formatDate(lead.followUpDate)}
                        </td>
                        <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                          {lead.assignedTo?.name || 'Unassigned'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            <Link
                              to={`/leads/${lead._id}`}
                              className="mp-btn mp-btn--secondary mp-btn--sm"
                              aria-label={`View ${lead.title}`}
                            >
                              <Eye size={14} aria-hidden="true" />
                              <span>Details</span>
                            </Link>
                            {canCreateOrEdit && (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openEditModal(lead)}
                                aria-label={`Edit ${lead.title}`}
                              >
                                <Edit2 size={14} aria-hidden="true" />
                              </Button>
                            )}
                            {isManagerOrAdmin && (
                              <Button
                                variant="danger-outline"
                                size="sm"
                                onClick={() => setDeleteTarget(lead)}
                                aria-label={`Delete ${lead.title}`}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
              entityLabel="leads"
            />
          </>
        ) : (
          <div className="mp-kanban">
            {LEAD_STATUSES.map((stage) => {
              const stageLeads = leads.filter((l) => l.status === stage);
              const stageValue = stageLeads.reduce(
                (sum, l) => sum + (Number(l.estimatedValue) || 0),
                0
              );
              const stageBadge = getLeadStatusBadgeProps(stage);

              return (
                <div key={stage} className="mp-kanban-col">
                  <div className="mp-kanban-col__header">
                    <StatusBadge variant={stageBadge.variant}>{stage}</StatusBadge>
                    <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {stageLeads.length} · {formatCurrency(stageValue)}
                    </span>
                  </div>

                  {stageLeads.length === 0 ? (
                    <div style={{ padding: '16px 8px', textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      No leads in {stage}
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div key={lead._id} className="mp-kanban-card">
                        <Link to={`/leads/${lead._id}`} style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                          {lead.title}
                        </Link>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                          {lead.companyId?.companyName || 'Company'}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                          <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            {formatCurrency(lead.estimatedValue || 0)}
                          </span>
                          <span>{lead.assignedTo?.name || 'Unassigned'}</span>
                        </div>
                        {canCreateOrEdit && (
                          <select
                            aria-label={`Move ${lead.title} stage`}
                            className="mp-select"
                            style={{ height: '30px', fontSize: 'var(--text-xs)', padding: '0 8px' }}
                            value={lead.status}
                            onChange={(e) => handleQuickStatusChange(lead._id, e.target.value)}
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        size="lg"
        title={editingLead ? 'Edit Lead' : 'Create Sales Lead'}
        onClose={() => setModalOpen(false)}
        disableClose={isSubmitting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="mp-lead-form" variant="primary" isLoading={isSubmitting} loadingText="Saving...">
              {editingLead ? 'Save Changes' : 'Create Lead'}
            </Button>
          </>
        }
      >
        <form id="mp-lead-form" onSubmit={handleSaveLead} className="mp-form-grid-2" noValidate>
          {formError && (
            <div className="mp-form-grid-2__full">
              <Alert variant="error">{formError}</Alert>
            </div>
          )}

          <div className="mp-form-grid-2__full">
            <Input
              label="Lead Title"
              name="title"
              required
              placeholder="e.g. ABC Jewellery Multi-Store ERP Rollout"
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
              error={fieldErrors.title}
            />
          </div>

          <div className="mp-field">
            <label htmlFor="lead-company" className="mp-label">
              Company <span className="mp-label__required">*</span>
            </label>
            <select
              id="lead-company"
              className={`mp-select ${fieldErrors.companyId ? 'mp-select--error' : ''}`.trim()}
              value={formData.companyId}
              onChange={(e) =>
                setFormData((p) => ({ ...p, companyId: e.target.value, contactId: '' }))
              }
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

          <div className="mp-field">
            <label htmlFor="lead-contact" className="mp-label">
              Contact Person
            </label>
            <select
              id="lead-contact"
              className="mp-select"
              value={formData.contactId}
              onChange={(e) => setFormData((p) => ({ ...p, contactId: e.target.value }))}
              disabled={!formData.companyId}
            >
              <option value="">Select contact (optional)</option>
              {companyContacts.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.firstName} {c.lastName} {c.designation ? `(${c.designation})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="mp-field">
            <label htmlFor="lead-status" className="mp-label">
              Lead Stage
            </label>
            <select
              id="lead-status"
              className="mp-select"
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
            >
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {isManagerOrAdmin && (
            <div className="mp-field">
              <label htmlFor="lead-assigned" className="mp-label">
                Assign Sales Representative
              </label>
              <select
                id="lead-assigned"
                className="mp-select"
                value={formData.assignedTo}
                onChange={(e) => setFormData((p) => ({ ...p, assignedTo: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {salesUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          )}

          <Input
            label="Estimated Value (INR)"
            name="estimatedValue"
            type="number"
            min="0"
            value={formData.estimatedValue}
            onChange={(e) => setFormData((p) => ({ ...p, estimatedValue: e.target.value }))}
            error={fieldErrors.estimatedValue}
          />

          <Input
            label="Next Follow-Up Date"
            name="followUpDate"
            type="date"
            value={formData.followUpDate}
            onChange={(e) => setFormData((p) => ({ ...p, followUpDate: e.target.value }))}
          />

          {!editingLead && (
            <div className="mp-field mp-form-grid-2__full">
              <label htmlFor="lead-initial-note" className="mp-label">
                Initial Note
              </label>
              <textarea
                id="lead-initial-note"
                className="mp-textarea"
                placeholder="Record initial context or enquiry details..."
                value={formData.initialNote}
                onChange={(e) => setFormData((p) => ({ ...p, initialNote: e.target.value }))}
              />
            </div>
          )}
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        size="sm"
        title="Delete Lead"
        onClose={() => setDeleteTarget(null)}
        disableClose={isDeleting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" isLoading={isDeleting} loadingText="Deleting..." onClick={handleConfirmDelete}>
              Delete Lead
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
        </p>
      </Modal>
    </div>
  );
}
