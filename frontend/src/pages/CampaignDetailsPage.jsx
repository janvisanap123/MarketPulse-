import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import * as campaignService from '../services/campaignService';
import { useAuth } from '../hooks/useAuth';
import { CAMPAIGN_ACCOUNT_STATUSES, CAMPAIGN_STATUSES, ROLES } from '../utils/constants';
import { formatCurrency, getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import Badge from '../components/common/Badge';
import IntentBadge from '../components/domain/IntentBadge';

export default function CampaignDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.MARKETING_MANAGER;

  const [data, setData] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await campaignService.getCampaignById(id);
      setData(res);

      if (canManage) {
        const audience = res.campaign?.targetAudience || {};
        const matching = await campaignService.previewAudience({
          industry: audience.industry || undefined,
          location: audience.location || undefined,
          intentLevel: audience.intentLevel || undefined,
          minIntentScore: audience.minIntentScore || undefined,
        });
        setCandidates(matching || []);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load campaign details.'));
    } finally {
      setLoading(false);
    }
  }, [id, canManage]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleStatusUpdate = async (status) => {
    setError('');
    setMessage('');
    try {
      const updated = await campaignService.updateCampaign(id, { status });
      setData(updated);
      setMessage(`Campaign status updated to ${status}.`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update campaign status.'));
    }
  };

  const handleAddSelected = async () => {
    if (selectedIds.length === 0) return;
    setError('');
    try {
      const updated = await campaignService.addTargetAccounts(id, selectedIds);
      setData(updated);
      setSelectedIds([]);
      setMessage('Selected target companies added to campaign.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to associate companies.'));
    }
  };

  const handleEngagementChange = async (accountId, engagementStatus) => {
    try {
      const updated = await campaignService.updateAccountEngagement(id, accountId, engagementStatus);
      setData(updated);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update engagement status.'));
    }
  };

  const handleRemoveAccount = async (accountId) => {
    try {
      const updated = await campaignService.removeTargetAccount(id, accountId);
      setData(updated);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to remove company from campaign.'));
    }
  };

  if (loading) return <Loader label="Loading campaign workspace..." />;
  if (!data?.campaign) return <Alert type="error" message={error || 'Campaign not found.'} />;

  const { campaign, accounts = [], performance = {} } = data;
  const associatedIds = new Set(accounts.map((a) => a.company?._id));
  const availableCandidates = candidates.filter((c) => !associatedIds.has(c._id));

  return (
    <div className="space-y-6">
      <Link
        to="/campaigns"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gold-dark hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Campaigns
      </Link>

      <Alert type="error" message={error} />
      <Alert type="success" message={message} />

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-2xl font-bold text-brown-espresso">{campaign.name}</h2>
              <Badge tone="gold">{campaign.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              {campaign.channel} · Budget {formatCurrency(campaign.budget)}
            </p>
            {campaign.description && (
              <p className="mt-3 text-sm text-brown">{campaign.description}</p>
            )}
          </div>

          {canManage && (
            <div className="w-44">
              <Select
                label="Campaign Status"
                value={campaign.status}
                onChange={(e) => handleStatusUpdate(e.target.value)}
                options={CAMPAIGN_STATUSES}
              />
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-canvas p-4 border border-cream">
            <p className="text-xs text-muted">Total Target Accounts</p>
            <p className="mt-1 font-data text-2xl font-bold text-brown-espresso">
              {performance.totalAccounts || 0}
            </p>
          </div>
          <div className="rounded-xl bg-canvas p-4 border border-cream">
            <p className="text-xs text-muted">Targeted</p>
            <p className="mt-1 font-data text-2xl font-bold text-brown">
              {performance.targetedCount || 0}
            </p>
          </div>
          <div className="rounded-xl bg-canvas p-4 border border-cream">
            <p className="text-xs text-muted">Engaged</p>
            <p className="mt-1 font-data text-2xl font-bold text-gold-dark">
              {performance.engagedCount || 0}
            </p>
          </div>
          <div className="rounded-xl bg-canvas p-4 border border-cream">
            <p className="text-xs text-muted">Converted</p>
            <p className="mt-1 font-data text-2xl font-bold text-emerald-700">
              {performance.convertedCount || 0}
            </p>
          </div>
        </div>
      </Card>

      {canManage && (
        <Card
          title="Matching Audience Accounts"
          subtitle="Companies matching this campaign's audience criteria"
          action={
            <Button
              variant="gold"
              size="sm"
              disabled={selectedIds.length === 0}
              onClick={handleAddSelected}
            >
              <Plus className="h-4 w-4" />
              Add Selected ({selectedIds.length})
            </Button>
          }
        >
          {availableCandidates.length === 0 ? (
            <p className="text-sm text-muted">
              All matching active companies are already associated or none matched the filters.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {availableCandidates.map((comp) => {
                const checked = selectedIds.includes(comp._id);
                return (
                  <label
                    key={comp._id}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-sm transition ${
                      checked ? 'border-gold bg-cream/60' : 'border-cream bg-canvas'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) => [...prev, comp._id]);
                          } else {
                            setSelectedIds((prev) => prev.filter((item) => item !== comp._id));
                          }
                        }}
                      />
                      <div className="truncate">
                        <p className="truncate font-semibold text-brown-espresso">{comp.name}</p>
                        <p className="truncate text-xs text-muted">{comp.location}</p>
                      </div>
                    </div>
                    <IntentBadge level={comp.intentLevel} score={comp.intentScore} />
                  </label>
                );
              })}
            </div>
          )}
        </Card>
      )}

      <Card title="Associated Campaign Accounts" subtitle="Track engagement progress per account">
        {accounts.length === 0 ? (
          <p className="text-sm text-muted">No companies enrolled in this campaign yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                  <th className="pb-3 pr-4">Company</th>
                  <th className="pb-3 pr-4">Intent Score</th>
                  <th className="pb-3 pr-4">Engagement Stage</th>
                  {canManage && <th className="pb-3 text-right">Remove</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-cream">
                {accounts.map((acc) => (
                  <tr key={acc._id}>
                    <td className="py-3 pr-4 font-semibold text-brown-espresso">
                      {acc.company?.name || 'Removed Company'}
                    </td>
                    <td className="py-3 pr-4">
                      <IntentBadge
                        level={acc.company?.intentLevel}
                        score={acc.company?.intentScore}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      {canManage ? (
                        <select
                          value={acc.engagementStatus}
                          onChange={(e) => handleEngagementChange(acc._id, e.target.value)}
                          className="mp-input max-w-[160px] py-1.5"
                        >
                          {CAMPAIGN_ACCOUNT_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone="neutral">{acc.engagementStatus}</Badge>
                      )}
                    </td>
                    {canManage && (
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveAccount(acc._id)}
                          className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
