import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Calendar, Edit2, Eye, Megaphone, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { campaignService } from '../services/campaignService';
import { extractApiError } from '../services/api';
import { CAMPAIGN_STATUSES, COMPANY_SIZES, USER_ROLES } from '../utils/constants';
import { formatDate, getCampaignStatusBadgeProps } from '../utils/badgeMaps';
import { validateRequired } from '../utils/validators';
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
  campaignName: '',
  description: '',
  targetIndustry: '',
  targetLocation: '',
  targetCompanySizes: [],
  minimumIntentScore: '60',
  startDate: '',
  endDate: '',
  status: 'Draft',
};

export function CampaignsPage() {
  const { user } = useAuth();
  const canManage =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.MARKETING_MANAGER;

  const [campaigns, setCampaigns] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [statusTab, setStatusTab] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [matchedCompanies, setMatchedCompanies] = useState([]);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState([]);
  const [isMatching, setIsMatching] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const params = { page, limit: 10 };
      if (statusTab) params.status = statusTab;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const data = await campaignService.listCampaigns(params);
      setCampaigns(data.campaigns || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load campaigns.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [page, statusTab, debouncedSearch]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  useEffect(() => {
    setPage(1);
  }, [statusTab, debouncedSearch]);

  const previewMatchingCompanies = useCallback(async (criteria) => {
    if (!canManage) return;
    setIsMatching(true);
    try {
      const params = {};
      if (criteria.targetIndustry?.trim()) params.targetIndustry = criteria.targetIndustry.trim();
      if (criteria.targetLocation?.trim()) params.targetLocation = criteria.targetLocation.trim();
      if (criteria.minimumIntentScore !== '') params.minimumIntentScore = criteria.minimumIntentScore;
      if (criteria.targetCompanySizes?.length > 0) {
        params.targetCompanySizes = criteria.targetCompanySizes.join(',');
      }
      const res = await campaignService.matchCompanies(params);
      const list = res.companies || [];
      setMatchedCompanies(list);
      return list;
    } catch {
      setMatchedCompanies([]);
      return [];
    } finally {
      setIsMatching(false);
    }
  }, [canManage]);

  const openCreateModal = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const nextForm = { ...INITIAL_FORM, startDate: today, endDate: nextMonth };
    setEditingCampaign(null);
    setFormData(nextForm);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
    const list = await previewMatchingCompanies(nextForm);
    setSelectedCompanyIds((list || []).map((c) => c._id));
  };

  const openEditModal = (camp) => {
    setEditingCampaign(camp);
    setFormData({
      campaignName: camp.campaignName || '',
      description: camp.description || '',
      targetIndustry: camp.targetIndustry || '',
      targetLocation: camp.targetLocation || '',
      targetCompanySizes: camp.targetCompanySizes || [],
      minimumIntentScore: String(camp.minimumIntentScore ?? 0),
      startDate: camp.startDate ? String(camp.startDate).slice(0, 10) : '',
      endDate: camp.endDate ? String(camp.endDate).slice(0, 10) : '',
      status: camp.status || 'Draft',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const toggleCompanySize = (size) => {
    setFormData((prev) => {
      const exists = prev.targetCompanySizes.includes(size);
      const targetCompanySizes = exists
        ? prev.targetCompanySizes.filter((s) => s !== size)
        : [...prev.targetCompanySizes, size];
      return { ...prev, targetCompanySizes };
    });
  };

  const handleFindMatchingClick = async () => {
    const list = await previewMatchingCompanies(formData);
    setSelectedCompanyIds((list || []).map((c) => c._id));
  };

  const validateForm = () => {
    const errors = {};
    const nameErr = validateRequired(formData.campaignName, 'Campaign name');
    if (nameErr) errors.campaignName = nameErr;
    if (!formData.startDate) errors.startDate = 'Start date is required.';
    if (!formData.endDate) errors.endDate = 'End date is required.';
    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      errors.endDate = 'End date must be on or after start date.';
    }
    const minScore = Number(formData.minimumIntentScore);
    if (!Number.isFinite(minScore) || minScore < 0 || minScore > 100) {
      errors.minimumIntentScore = 'Score must be between 0 and 100.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveCampaign = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        campaignName: formData.campaignName.trim(),
        description: formData.description.trim(),
        targetIndustry: formData.targetIndustry.trim(),
        targetLocation: formData.targetLocation.trim(),
        targetCompanySizes: formData.targetCompanySizes,
        minimumIntentScore: Number(formData.minimumIntentScore) || 0,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
      };

      if (editingCampaign) {
        const res = await campaignService.updateCampaign(editingCampaign._id, payload);
        setFeedback(res.message || 'Campaign updated successfully.');
      } else {
        payload.companyIds = selectedCompanyIds;
        const res = await campaignService.createCampaign(payload);
        setFeedback(res.message || 'Campaign created successfully.');
      }
      setModalOpen(false);
      await fetchCampaigns();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to save campaign.');
      setFormError(parsed.message);
      if (parsed.fieldErrors) setFieldErrors((p) => ({ ...p, ...parsed.fieldErrors }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteOrArchive = async (archive) => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await campaignService.deleteCampaign(deleteTarget._id, archive);
      setFeedback(res.message || 'Campaign updated.');
      setDeleteTarget(null);
      await fetchCampaigns();
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to remove campaign.');
      setPageError(parsed.message);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Marketing Campaigns"
        subtitle="Define target audiences, select matching high-intent companies, and track conversions."
        actions={
          canManage ? (
            <Button variant="primary" onClick={openCreateModal}>
              <Plus size={16} aria-hidden="true" />
              <span>Create Campaign</span>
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
              <Button variant="secondary" size="sm" onClick={fetchCampaigns}>
                Retry
              </Button>
            </div>
          </Alert>
        </div>
      )}

      <div className="mp-tabs" role="tablist" aria-label="Campaign status filter">
        {['', ...CAMPAIGN_STATUSES].map((st) => (
          <button
            key={st || 'all'}
            type="button"
            role="tab"
            aria-selected={statusTab === st}
            className={`mp-tab ${statusTab === st ? 'mp-tab--active' : ''}`.trim()}
            onClick={() => setStatusTab(st)}
          >
            {st || 'All Campaigns'}
          </button>
        ))}
      </div>

      <div className="mp-toolbar">
        <div style={{ flex: '1 1 260px', maxWidth: '360px' }}>
          <Input
            label="Search Campaigns"
            name="campaign-search"
            placeholder="Campaign name, industry, or location..."
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Card>
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading campaigns...
          </div>
        </Card>
      ) : campaigns.length === 0 ? (
        <Card>
          <EmptyState
            icon={Megaphone}
            title={search || statusTab ? 'No campaigns match your filters' : 'No marketing campaigns yet'}
            description="Create a campaign to target companies by industry, location, size, and minimum buying intent score."
            action={
              canManage && !search && !statusTab ? (
                <Button variant="primary" onClick={openCreateModal}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Create Campaign</span>
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          <div className="mp-grid-2">
            {campaigns.map((camp) => {
              const statusBadge = getCampaignStatusBadgeProps(camp.status);
              const analytics = camp.analytics || {};
              return (
                <Card key={camp._id}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                      <div>
                        <Link to={`/campaigns/${camp._id}`} style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
                          {camp.campaignName}
                        </Link>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                          <Calendar size={13} aria-hidden="true" />
                          <span>
                            {formatDate(camp.startDate)} – {formatDate(camp.endDate)}
                          </span>
                        </div>
                      </div>
                      <StatusBadge variant={statusBadge.variant}>{statusBadge.label}</StatusBadge>
                    </div>

                    {camp.description && (
                      <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {camp.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {camp.targetIndustry && (
                        <StatusBadge variant="indigo" showDot={false}>
                          Industry: {camp.targetIndustry}
                        </StatusBadge>
                      )}
                      {camp.targetLocation && (
                        <StatusBadge variant="info" showDot={false}>
                          Location: {camp.targetLocation}
                        </StatusBadge>
                      )}
                      <StatusBadge variant="cyan" showDot={false}>
                        Min Intent: {camp.minimumIntentScore ?? 0}+
                      </StatusBadge>
                      {camp.targetCompanySizes?.length > 0 && (
                        <StatusBadge variant="neutral" showDot={false}>
                          Sizes: {camp.targetCompanySizes.join(', ')}
                        </StatusBadge>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                        gap: '8px',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-surface-subtle)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Companies</div>
                        <div className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-md)' }}>
                          {analytics.totalTargetedCompanies ?? 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Contacts</div>
                        <div className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-md)' }}>
                          {analytics.totalContactsTargeted ?? 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Enquiries</div>
                        <div className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-md)' }}>
                          {analytics.totalEnquiries ?? 0}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Conv. Rate</div>
                        <div className="tabular-nums" style={{ fontWeight: 700, fontSize: 'var(--text-md)', color: 'var(--status-success-text)' }}>
                          {analytics.conversionRate ?? 0}%
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <Link to={`/campaigns/${camp._id}`} className="mp-btn mp-btn--secondary mp-btn--sm">
                        <Eye size={14} aria-hidden="true" />
                        <span>View Campaign</span>
                      </Link>

                      {canManage && (
                        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                          <Button variant="secondary" size="sm" onClick={() => openEditModal(camp)}>
                            <Edit2 size={14} aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button variant="danger-outline" size="sm" onClick={() => setDeleteTarget(camp)}>
                            <Trash2 size={14} aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div style={{ marginTop: 'var(--space-5)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              total={pagination.total}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
              entityLabel="campaigns"
            />
          </div>
        </>
      )}

      <Modal
        isOpen={modalOpen}
        size="lg"
        title={editingCampaign ? 'Edit Campaign' : 'Create Marketing Campaign'}
        onClose={() => setModalOpen(false)}
        disableClose={isSubmitting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="mp-campaign-form" variant="primary" isLoading={isSubmitting} loadingText="Saving...">
              {editingCampaign ? 'Save Changes' : 'Create Campaign'}
            </Button>
          </>
        }
      >
        <form id="mp-campaign-form" onSubmit={handleSaveCampaign} className="mp-form-grid-2" noValidate>
          {formError && (
            <div className="mp-form-grid-2__full">
              <Alert variant="error">{formError}</Alert>
            </div>
          )}

          <div className="mp-form-grid-2__full">
            <Input
              label="Campaign Name"
              name="campaignName"
              required
              placeholder="e.g. Jewellery ERP India Q1 Outreach"
              value={formData.campaignName}
              onChange={(e) => setFormData((p) => ({ ...p, campaignName: e.target.value }))}
              error={fieldErrors.campaignName}
            />
          </div>

          <div className="mp-field mp-form-grid-2__full">
            <label htmlFor="camp-description" className="mp-label">
              Description
            </label>
            <textarea
              id="camp-description"
              className="mp-textarea"
              placeholder="Campaign objective and messaging focus..."
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <Input
            label="Target Industry"
            name="targetIndustry"
            placeholder="e.g. Jewellery"
            value={formData.targetIndustry}
            onChange={(e) => setFormData((p) => ({ ...p, targetIndustry: e.target.value }))}
          />

          <Input
            label="Target Location"
            name="targetLocation"
            placeholder="e.g. India or Mumbai"
            value={formData.targetLocation}
            onChange={(e) => setFormData((p) => ({ ...p, targetLocation: e.target.value }))}
          />

          <Input
            label="Minimum Intent Score (0–100)"
            name="minimumIntentScore"
            type="number"
            min="0"
            max="100"
            value={formData.minimumIntentScore}
            onChange={(e) => setFormData((p) => ({ ...p, minimumIntentScore: e.target.value }))}
            error={fieldErrors.minimumIntentScore}
          />

          <div className="mp-field">
            <label htmlFor="camp-status" className="mp-label">
              Campaign Status
            </label>
            <select
              id="camp-status"
              className="mp-select"
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
            >
              {CAMPAIGN_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Start Date"
            name="startDate"
            type="date"
            required
            value={formData.startDate}
            onChange={(e) => setFormData((p) => ({ ...p, startDate: e.target.value }))}
            error={fieldErrors.startDate}
          />

          <Input
            label="End Date"
            name="endDate"
            type="date"
            required
            value={formData.endDate}
            onChange={(e) => setFormData((p) => ({ ...p, endDate: e.target.value }))}
            error={fieldErrors.endDate}
          />

          <div className="mp-field mp-form-grid-2__full">
            <span className="mp-label">Target Company Sizes (optional)</span>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {COMPANY_SIZES.map((sz) => (
                <label key={sz} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.targetCompanySizes.includes(sz)}
                    onChange={() => toggleCompanySize(sz)}
                  />
                  <span>{sz}</span>
                </label>
              ))}
            </div>
          </div>

          {!editingCampaign && (
            <div className="mp-form-grid-2__full" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    Matching Target Companies ({matchedCompanies.length})
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    Click &ldquo;Find Matching Companies&rdquo; after adjusting criteria above.
                  </div>
                </div>
                <Button type="button" variant="secondary" size="sm" isLoading={isMatching} onClick={handleFindMatchingClick}>
                  Find Matching Companies
                </Button>
              </div>

              {matchedCompanies.length === 0 ? (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', padding: '10px', backgroundColor: 'var(--bg-surface-subtle)', borderRadius: 'var(--radius-md)' }}>
                  No companies currently match these criteria. You can still create the campaign and associate companies later.
                </div>
              ) : (
                <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '8px' }}>
                  {matchedCompanies.map((c) => {
                    const checked = selectedCompanyIds.includes(c._id);
                    return (
                      <label
                        key={c._id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '6px 8px',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedCompanyIds((prev) =>
                                checked ? prev.filter((id) => id !== c._id) : [...prev, c._id]
                              )
                            }
                          />
                          <span style={{ fontWeight: 500, fontSize: 'var(--text-sm)' }}>{c.companyName}</span>
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                            {c.industry} · {c.location} · {c.companySize}
                          </span>
                        </span>
                        <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                          Score: {c.intentScore}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        size="sm"
        title="Archive or Delete Campaign"
        onClose={() => setDeleteTarget(null)}
        disableClose={isDeleting}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="secondary" isLoading={isDeleting} onClick={() => handleDeleteOrArchive(true)}>
              <Archive size={14} aria-hidden="true" />
              <span>Archive</span>
            </Button>
            <Button variant="danger" isLoading={isDeleting} onClick={() => handleDeleteOrArchive(false)}>
              Delete
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Do you want to archive <strong>{deleteTarget?.campaignName}</strong> or permanently delete it?
        </p>
      </Modal>
    </div>
  );
}
