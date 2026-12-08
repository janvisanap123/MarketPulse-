import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { campaignService } from '../services/campaignService';
import { extractApiError } from '../services/api';
import { CAMPAIGN_ENGAGEMENT_STATUSES, USER_ROLES } from '../utils/constants';
import {
  formatDate,
  getCampaignStatusBadgeProps,
  getEngagementBadgeProps,
} from '../utils/badgeMaps';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { IntentBadge } from '../components/domain/IntentBadge';

export function CampaignDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.MARKETING_MANAGER;

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [matchingList, setMatchingList] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isAdding, setIsAdding] = useState(false);

  const fetchCampaign = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const res = await campaignService.getCampaignById(id);
      setData(res);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load campaign details.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCampaign();
  }, [fetchCampaign]);

  const openAddCompaniesModal = async () => {
    if (!data?.campaign) return;
    const c = data.campaign;
    setAddModalOpen(true);
    try {
      const res = await campaignService.matchCompanies({
        targetIndustry: c.targetIndustry || undefined,
        targetLocation: c.targetLocation || undefined,
        minimumIntentScore: c.minimumIntentScore || 0,
        targetCompanySizes:
          c.targetCompanySizes?.length > 0 ? c.targetCompanySizes.join(',') : undefined,
      });
      const existingIds = new Set((data.accounts || []).map((a) => a.companyId?._id));
      const available = (res.companies || []).filter((comp) => !existingIds.has(comp._id));
      setMatchingList(available);
      setSelectedIds(available.map((comp) => comp._id));
    } catch {
      setMatchingList([]);
    }
  };

  const handleAssociateCompanies = async () => {
    if (selectedIds.length === 0) return;
    setIsAdding(true);
    try {
      const res = await campaignService.associateCompanies(id, selectedIds);
      setData(res);
      setFeedback('Target companies added to campaign.');
      setAddModalOpen(false);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to associate companies.');
      setPageError(parsed.message);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveCompany = async (companyId) => {
    try {
      const res = await campaignService.removeCompany(id, companyId);
      setData(res);
      setFeedback('Company removed from campaign.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to remove company.');
      setPageError(parsed.message);
    }
  };

  const handleEngagementChange = async (companyId, engagementStatus) => {
    try {
      const res = await campaignService.updateAccountEngagement(id, companyId, {
        engagementStatus,
      });
      setData(res);
      setFeedback('Campaign account engagement updated.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update engagement.');
      setPageError(parsed.message);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading campaign performance...
        </div>
      </Card>
    );
  }

  if (pageError && !data?.campaign) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Link to="/campaigns" className="mp-btn mp-btn--secondary mp-btn--sm" style={{ alignSelf: 'flex-start' }}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Campaigns</span>
        </Link>
        <Alert variant="error">{pageError}</Alert>
      </div>
    );
  }

  const { campaign, accounts = [], analytics = {} } = data;
  const statusBadge = getCampaignStatusBadgeProps(campaign.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <Link to="/campaigns" className="mp-btn mp-btn--secondary mp-btn--sm">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Campaigns</span>
        </Link>

        {canManage && (
          <Button variant="primary" size="sm" onClick={openAddCompaniesModal}>
            <Plus size={14} aria-hidden="true" />
            <span>Add Matching Companies</span>
          </Button>
        )}
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {pageError && <Alert variant="error">{pageError}</Alert>}

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
                {campaign.campaignName}
              </h1>
              <StatusBadge variant={statusBadge.variant}>{statusBadge.label}</StatusBadge>
            </div>
            {campaign.description && (
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                {campaign.description}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
              {campaign.targetIndustry && (
                <StatusBadge variant="indigo" showDot={false}>
                  Industry: {campaign.targetIndustry}
                </StatusBadge>
              )}
              {campaign.targetLocation && (
                <StatusBadge variant="info" showDot={false}>
                  Location: {campaign.targetLocation}
                </StatusBadge>
              )}
              <StatusBadge variant="cyan" showDot={false}>
                Min Intent: {campaign.minimumIntentScore ?? 0}+
              </StatusBadge>
              {campaign.targetCompanySizes?.length > 0 && (
                <StatusBadge variant="neutral" showDot={false}>
                  Sizes: {campaign.targetCompanySizes.join(', ')}
                </StatusBadge>
              )}
            </div>
          </div>

          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', textAlign: 'right' }}>
            <div>
              Schedule: <strong>{formatDate(campaign.startDate)} – {formatDate(campaign.endDate)}</strong>
            </div>
            <div>Created by: <strong>{campaign.createdBy?.name || 'Marketing Manager'}</strong></div>
          </div>
        </div>
      </Card>

      <div className="mp-kpi-strip">
        <div className="mp-kpi-card">
          <div className="mp-kpi-card__label">Targeted Companies</div>
          <div className="mp-kpi-card__value tabular-nums">{analytics.totalTargetedCompanies ?? 0}</div>
        </div>
        <div className="mp-kpi-card">
          <div className="mp-kpi-card__label">Contacts Targeted</div>
          <div className="mp-kpi-card__value tabular-nums">{analytics.totalContactsTargeted ?? 0}</div>
        </div>
        <div className="mp-kpi-card">
          <div className="mp-kpi-card__label">Enquiries</div>
          <div className="mp-kpi-card__value tabular-nums">{analytics.totalEnquiries ?? 0}</div>
        </div>
        <div className="mp-kpi-card">
          <div className="mp-kpi-card__label">Converted Leads</div>
          <div className="mp-kpi-card__value tabular-nums">{analytics.convertedLeads ?? 0}</div>
        </div>
        <div className="mp-kpi-card">
          <div className="mp-kpi-card__label">Conversion Rate</div>
          <div className="mp-kpi-card__value tabular-nums" style={{ color: 'var(--status-success-text)' }}>
            {analytics.conversionRate ?? 0}%
          </div>
        </div>
      </div>

      <Card
        title={`Targeted Companies (${accounts.length})`}
        subtitle="Accounts associated with this campaign and their engagement progress"
      >
        {accounts.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No companies targeted yet"
            description="Associate companies matching your target industry, location, size, and intent score."
            action={
              canManage ? (
                <Button variant="primary" size="sm" onClick={openAddCompaniesModal}>
                  <Plus size={14} aria-hidden="true" />
                  <span>Add Matching Companies</span>
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="mp-table-wrap">
            <table className="mp-table">
              <thead>
                <tr>
                  <th scope="col">Company</th>
                  <th scope="col">Industry &amp; Location</th>
                  <th scope="col">Buying Intent</th>
                  <th scope="col">Engagement Status</th>
                  <th scope="col">Added On</th>
                  {canManage && <th scope="col">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => {
                  const comp = acc.companyId;
                  const eng = getEngagementBadgeProps(acc.engagementStatus);
                  return (
                    <tr key={acc._id}>
                      <td style={{ fontWeight: 600 }}>
                        <Link to={`/companies/${comp._id}`}>{comp.companyName}</Link>
                      </td>
                      <td>
                        <div>{comp.industry}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                          {[comp.location, comp.country].filter(Boolean).join(', ')} · {comp.companySize}
                        </div>
                      </td>
                      <td>
                        <IntentBadge score={comp.intentScore} classification={comp.intentClassification} />
                      </td>
                      <td>
                        {canManage ? (
                          <select
                            aria-label={`Engagement status for ${comp.companyName}`}
                            className="mp-select"
                            style={{ width: '136px', height: '32px', padding: '0 8px', fontSize: 'var(--text-xs)' }}
                            value={acc.engagementStatus}
                            onChange={(e) => handleEngagementChange(comp._id, e.target.value)}
                          >
                            {CAMPAIGN_ENGAGEMENT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusBadge variant={eng.variant}>{eng.label}</StatusBadge>
                        )}
                      </td>
                      <td className="tabular-nums" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {formatDate(acc.addedAt)}
                      </td>
                      {canManage && (
                        <td>
                          <Button
                            variant="danger-outline"
                            size="sm"
                            onClick={() => handleRemoveCompany(comp._id)}
                            aria-label={`Remove ${comp.companyName}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={addModalOpen}
        title="Add Matching Companies to Campaign"
        onClose={() => setAddModalOpen(false)}
        disableClose={isAdding}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)} disabled={isAdding}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={selectedIds.length === 0}
              isLoading={isAdding}
              loadingText="Adding..."
              onClick={handleAssociateCompanies}
            >
              Add Selected ({selectedIds.length})
            </Button>
          </>
        }
      >
        {matchingList.length === 0 ? (
          <div style={{ padding: '16px 0', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
            All matching companies are already associated with this campaign, or no companies match the criteria yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
            {matchingList.map((comp) => {
              const checked = selectedIds.includes(comp._id);
              return (
                <label
                  key={comp._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          checked ? prev.filter((item) => item !== comp._id) : [...prev, comp._id]
                        )
                      }
                    />
                    <span>
                      <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{comp.companyName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {comp.industry} · {comp.location} · {comp.companySize}
                      </div>
                    </span>
                  </span>
                  <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                    Intent: {comp.intentScore}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
