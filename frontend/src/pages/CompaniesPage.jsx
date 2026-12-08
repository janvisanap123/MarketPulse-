import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Edit2,
  ExternalLink,
  Eye,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { companyService } from '../services/companyService';
import { userService } from '../services/userService';
import { extractApiError } from '../services/api';
import {
  COMPANY_SIZES,
  COMPANY_STATUSES,
  INTENT_CLASSIFICATIONS,
  USER_ROLES,
} from '../utils/constants';
import { formatCurrency, getCompanyStatusBadgeProps } from '../utils/badgeMaps';
import {
  validateNonNegativeNumber,
  validateOptionalEmail,
  validateOptionalUrl,
  validateRequired,
} from '../utils/validators';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { IntentBadge } from '../components/domain/IntentBadge';

const INITIAL_FORM = {
  companyName: '',
  website: '',
  industry: '',
  companySize: 'Medium',
  location: '',
  country: '',
  phone: '',
  email: '',
  employeeCount: '',
  annualRevenue: '',
  status: 'Prospect',
  assignedTo: '',
  description: '',
};

const INTENT_PILLS = [
  { value: '', label: 'All Accounts' },
  { value: INTENT_CLASSIFICATIONS.HIGH, label: 'High Intent (70–100)' },
  { value: INTENT_CLASSIFICATIONS.MEDIUM, label: 'Medium Intent (40–69)' },
  { value: INTENT_CLASSIFICATIONS.LOW, label: 'Low Intent (0–39)' },
];

export function CompaniesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const canManageCompanies =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.SALES_MANAGER;

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [salesUsers, setSalesUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 350);
  const [industry, setIndustry] = useState('');
  const debouncedIndustry = useDebounce(industry, 350);
  const [location, setLocation] = useState('');
  const debouncedLocation = useDebounce(location, 350);
  const [companySize, setCompanySize] = useState('');
  const [status, setStatus] = useState('');
  const [intentClassification, setIntentClassification] = useState(searchParams.get('intent') || '');
  const [sortOption, setSortOption] = useState('intentScore:desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!canManageCompanies) return;
    userService
      .listUsers()
      .then((res) => setSalesUsers(res.users || []))
      .catch(() => {
        // Non-blocking: assignment dropdown stays optional if user list fails
      });
  }, [canManageCompanies]);

  const fetchCompanies = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const [sortBy, sortOrder] = sortOption.split(':');
      const params = {
        page,
        limit,
        sortBy,
        sortOrder,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (debouncedIndustry.trim()) params.industry = debouncedIndustry.trim();
      if (debouncedLocation.trim()) params.location = debouncedLocation.trim();
      if (companySize) params.companySize = companySize;
      if (status) params.status = status;
      if (intentClassification) params.intentClassification = intentClassification;

      const data = await companyService.listCompanies(params);
      setCompanies(data.companies || []);
      setPagination(data.pagination || { total: 0, page: 1, limit, totalPages: 1 });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load companies.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    limit,
    sortOption,
    debouncedSearch,
    debouncedIndustry,
    debouncedLocation,
    companySize,
    status,
    intentClassification,
  ]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    debouncedIndustry,
    debouncedLocation,
    companySize,
    status,
    intentClassification,
    sortOption,
  ]);

  const hasActiveFilters = Boolean(
    search || industry || location || companySize || status || intentClassification
  );

  const clearFilters = () => {
    setSearch('');
    setIndustry('');
    setLocation('');
    setCompanySize('');
    setStatus('');
    setIntentClassification('');
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingCompany(null);
    setFormData(INITIAL_FORM);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingCompany(company);
    setFormData({
      companyName: company.companyName || '',
      website: company.website || '',
      industry: company.industry || '',
      companySize: company.companySize || 'Medium',
      location: company.location || '',
      country: company.country || '',
      phone: company.phone || '',
      email: company.email || '',
      employeeCount: company.employeeCount ?? '',
      annualRevenue: company.annualRevenue ?? '',
      status: company.status || 'Prospect',
      assignedTo: company.assignedTo?._id || company.assignedTo || '',
      description: company.description || '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const validateForm = () => {
    const errors = {};
    const nameErr = validateRequired(formData.companyName, 'Company name');
    if (nameErr) errors.companyName = nameErr;

    const industryErr = validateRequired(formData.industry, 'Industry');
    if (industryErr) errors.industry = industryErr;

    const locationErr = validateRequired(formData.location, 'Location');
    if (locationErr) errors.location = locationErr;

    const websiteErr = validateOptionalUrl(formData.website);
    if (websiteErr) errors.website = websiteErr;

    const emailErr = validateOptionalEmail(formData.email);
    if (emailErr) errors.email = emailErr;

    const empErr = validateNonNegativeNumber(formData.employeeCount, 'Employee count');
    if (empErr) errors.employeeCount = empErr;

    const revErr = validateNonNegativeNumber(formData.annualRevenue, 'Annual revenue');
    if (revErr) errors.annualRevenue = revErr;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveCompany = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        companyName: formData.companyName.trim(),
        website: formData.website.trim(),
        industry: formData.industry.trim(),
        companySize: formData.companySize,
        location: formData.location.trim(),
        country: formData.country.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        employeeCount: formData.employeeCount === '' ? 0 : Number(formData.employeeCount),
        annualRevenue: formData.annualRevenue === '' ? 0 : Number(formData.annualRevenue),
        status: formData.status,
        assignedTo: formData.assignedTo || null,
        description: formData.description.trim(),
      };

      if (editingCompany) {
        const res = await companyService.updateCompany(editingCompany._id, payload);
        setFeedback(res.message || 'Company updated successfully.');
      } else {
        const res = await companyService.createCompany(payload);
        setFeedback(res.message || 'Company created successfully.');
      }
      setModalOpen(false);
      await fetchCompanies();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to save company.');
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
      const res = await companyService.deleteCompany(deleteTarget._id);
      setFeedback(res.message || 'Company deleted successfully.');
      setDeleteTarget(null);
      await fetchCompanies();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete company.');
      setPageError(parsed.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Companies"
        subtitle="Manage target B2B accounts, monitor buying intent scores, and prioritize outreach."
        actions={
          canManageCompanies ? (
            <Button variant="primary" onClick={openCreateModal}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Company</span>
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
              <Button variant="secondary" size="sm" onClick={fetchCompanies}>
                Retry
              </Button>
            </div>
          </Alert>
        </div>
      )}

      <div className="mp-filter-pills" role="group" aria-label="Filter by buying intent">
        {INTENT_PILLS.map((pill) => {
          const active = intentClassification === pill.value;
          return (
            <button
              key={pill.label}
              type="button"
              className={`mp-pill-btn ${active ? 'mp-pill-btn--active' : ''}`.trim()}
              onClick={() => setIntentClassification(pill.value)}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <Card>
        <div className="mp-toolbar">
          <div style={{ flex: '1 1 220px', maxWidth: '280px' }}>
            <Input
              label="Search Company"
              name="company-search"
              placeholder="Search by company name..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ flex: '1 1 150px', maxWidth: '190px' }}>
            <Input
              label="Industry"
              name="industry-filter"
              placeholder="e.g. Jewellery"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>

          <div style={{ flex: '1 1 150px', maxWidth: '190px' }}>
            <Input
              label="Location / Country"
              name="location-filter"
              placeholder="e.g. Mumbai, India"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="mp-field" style={{ minWidth: '130px' }}>
            <label htmlFor="size-filter" className="mp-label">
              Size
            </label>
            <select
              id="size-filter"
              className="mp-select"
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
            >
              <option value="">All Sizes</option>
              {COMPANY_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="mp-field" style={{ minWidth: '140px' }}>
            <label htmlFor="status-filter" className="mp-label">
              Status
            </label>
            <select
              id="status-filter"
              className="mp-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {COMPANY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="mp-field" style={{ minWidth: '195px' }}>
            <label htmlFor="sort-companies" className="mp-label">
              Sort By
            </label>
            <select
              id="sort-companies"
              className="mp-select"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="intentScore:desc">Intent Score: High to Low</option>
              <option value="intentScore:asc">Intent Score: Low to High</option>
              <option value="annualRevenue:desc">Annual Revenue: High to Low</option>
              <option value="createdAt:desc">Newest First</option>
              <option value="companyName:asc">Company Name (A–Z)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="md" onClick={clearFilters}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Clear</span>
            </Button>
          )}
        </div>

        <div className="mp-table-wrap">
          <table className="mp-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Industry &amp; Location</th>
                <th scope="col">Size</th>
                <th scope="col">Annual Revenue</th>
                <th scope="col">Buying Intent</th>
                <th scope="col">Status</th>
                <th scope="col">Assigned Rep</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                    Loading companies...
                  </td>
                </tr>
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 0 }}>
                    <EmptyState
                      icon={Building2}
                      title={
                        hasActiveFilters
                          ? 'No companies match your filters'
                          : 'No companies added yet'
                      }
                      description={
                        hasActiveFilters
                          ? 'Try adjusting your search term, industry, location, or intent filter.'
                          : 'Start building your B2B account intelligence database by adding your first target company.'
                      }
                      action={
                        hasActiveFilters ? (
                          <Button variant="secondary" onClick={clearFilters}>
                            Clear Filters
                          </Button>
                        ) : canManageCompanies ? (
                          <Button variant="primary" onClick={openCreateModal}>
                            <Plus size={16} aria-hidden="true" />
                            <span>Add Company</span>
                          </Button>
                        ) : null
                      }
                    />
                  </td>
                </tr>
              ) : (
                companies.map((company) => {
                  const statusBadge = getCompanyStatusBadgeProps(company.status);
                  const websiteHref =
                    company.website && !/^https?:\/\//i.test(company.website)
                      ? `https://${company.website}`
                      : company.website;

                  return (
                    <tr key={company._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          <Link to={`/companies/${company._id}`}>{company.companyName}</Link>
                        </div>
                        {company.website ? (
                          <a
                            href={websiteHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 'var(--text-xs)',
                              color: 'var(--text-muted)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <span>{company.website}</span>
                            <ExternalLink size={11} aria-hidden="true" />
                          </a>
                        ) : (
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {company.email || 'No website listed'}
                          </span>
                        )}
                      </td>

                      <td>
                        <div style={{ fontWeight: 500 }}>{company.industry}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                          {[company.location, company.country].filter(Boolean).join(', ')}
                        </div>
                      </td>

                      <td>
                        <StatusBadge variant="neutral" showDot={false}>
                          {company.companySize}
                        </StatusBadge>
                      </td>

                      <td className="tabular-nums" style={{ fontWeight: 500 }}>
                        {company.annualRevenue ? formatCurrency(company.annualRevenue) : '—'}
                      </td>

                      <td>
                        <IntentBadge
                          score={company.intentScore}
                          classification={company.intentClassification}
                        />
                      </td>

                      <td>
                        <StatusBadge variant={statusBadge.variant}>
                          {statusBadge.label}
                        </StatusBadge>
                      </td>

                      <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {company.assignedTo?.name || 'Unassigned'}
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                          <Link
                            to={`/companies/${company._id}`}
                            className="mp-btn mp-btn--secondary mp-btn--sm"
                            aria-label={`View ${company.companyName}`}
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>View</span>
                          </Link>

                          {canManageCompanies && (
                            <>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openEditModal(company)}
                                aria-label={`Edit ${company.companyName}`}
                              >
                                <Edit2 size={14} aria-hidden="true" />
                              </Button>
                              <Button
                                variant="danger-outline"
                                size="sm"
                                onClick={() => setDeleteTarget(company)}
                                aria-label={`Delete ${company.companyName}`}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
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
          entityLabel="companies"
        />
      </Card>

      <Modal
        isOpen={modalOpen}
        size="lg"
        title={editingCompany ? 'Edit Company' : 'Add Target Company'}
        onClose={() => setModalOpen(false)}
        disableClose={isSubmitting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="mp-company-form"
              variant="primary"
              isLoading={isSubmitting}
              loadingText="Saving..."
            >
              {editingCompany ? 'Save Changes' : 'Create Company'}
            </Button>
          </>
        }
      >
        <form id="mp-company-form" onSubmit={handleSaveCompany} className="mp-form-grid-2" noValidate>
          {formError && (
            <div className="mp-form-grid-2__full">
              <Alert variant="error">{formError}</Alert>
            </div>
          )}

          <Input
            label="Company Name"
            name="companyName"
            required
            placeholder="e.g. ABC Jewellery"
            value={formData.companyName}
            onChange={(e) => setFormData((p) => ({ ...p, companyName: e.target.value }))}
            error={fieldErrors.companyName}
          />

          <Input
            label="Website"
            name="website"
            placeholder="https://abcjewellery.com"
            value={formData.website}
            onChange={(e) => setFormData((p) => ({ ...p, website: e.target.value }))}
            error={fieldErrors.website}
          />

          <Input
            label="Industry"
            name="industry"
            required
            placeholder="e.g. Jewellery"
            value={formData.industry}
            onChange={(e) => setFormData((p) => ({ ...p, industry: e.target.value }))}
            error={fieldErrors.industry}
          />

          <div className="mp-field">
            <label htmlFor="company-size" className="mp-label">
              Company Size <span className="mp-label__required">*</span>
            </label>
            <select
              id="company-size"
              className="mp-select"
              value={formData.companySize}
              onChange={(e) => setFormData((p) => ({ ...p, companySize: e.target.value }))}
            >
              {COMPANY_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Location (City / Region)"
            name="location"
            required
            placeholder="e.g. Mumbai"
            value={formData.location}
            onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
            error={fieldErrors.location}
          />

          <Input
            label="Country"
            name="country"
            placeholder="e.g. India"
            value={formData.country}
            onChange={(e) => setFormData((p) => ({ ...p, country: e.target.value }))}
          />

          <Input
            label="Phone"
            name="phone"
            placeholder="+91-9876543210"
            value={formData.phone}
            onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
          />

          <Input
            label="Company Email"
            name="email"
            type="email"
            placeholder="contact@abcjewellery.com"
            value={formData.email}
            onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
            error={fieldErrors.email}
          />

          <Input
            label="Employee Count"
            name="employeeCount"
            type="number"
            min="0"
            placeholder="120"
            value={formData.employeeCount}
            onChange={(e) => setFormData((p) => ({ ...p, employeeCount: e.target.value }))}
            error={fieldErrors.employeeCount}
          />

          <Input
            label="Annual Revenue (INR)"
            name="annualRevenue"
            type="number"
            min="0"
            placeholder="15000000"
            value={formData.annualRevenue}
            onChange={(e) => setFormData((p) => ({ ...p, annualRevenue: e.target.value }))}
            error={fieldErrors.annualRevenue}
          />

          <div className="mp-field">
            <label htmlFor="company-status" className="mp-label">
              Account Status
            </label>
            <select
              id="company-status"
              className="mp-select"
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
            >
              {COMPANY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="mp-field">
            <label htmlFor="company-assigned" className="mp-label">
              Assigned Sales Representative
            </label>
            <select
              id="company-assigned"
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

          <div className="mp-field mp-form-grid-2__full">
            <label htmlFor="company-description" className="mp-label">
              Description
            </label>
            <textarea
              id="company-description"
              className="mp-textarea"
              placeholder="Notes on business profile, jewellery branches, ERP needs..."
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        size="sm"
        title="Delete Company"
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
              Delete Company
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Are you sure you want to delete <strong>{deleteTarget?.companyName}</strong>? Associated
          contacts, leads, and website activities for this company will also be removed.
        </p>
      </Modal>
    </div>
  );
}
