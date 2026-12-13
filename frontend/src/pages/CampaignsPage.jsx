import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Plus, Search, Trash2 } from 'lucide-react';
import * as campaignService from '../services/campaignService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { CAMPAIGN_STATUSES, INTENT_LEVELS, JEWELLERY_SEGMENTS, ROLES } from '../utils/constants';
import { formatCurrency, getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import Pagination from '../components/common/Pagination';

const EMPTY_FORM = {
  name: '',
  description: '',
  channel: 'Email & Executive Outreach',
  status: 'Draft',
  budget: '',
  startDate: '',
  endDate: '',
  industry: '',
  location: '',
  intentLevel: '',
  minIntentScore: '',
};

export default function CampaignsPage() {
  const { user } = useAuth();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.MARKETING_MANAGER;

  const [campaigns, setCampaigns] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await campaignService.listCampaigns({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
      });
      setCampaigns(res.campaigns || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load campaigns.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Campaign name is required.');
      return;
    }

    setSaving(true);
    try {
      await campaignService.createCampaign({
        name: form.name,
        description: form.description,
        channel: form.channel,
        status: form.status,
        budget: Number(form.budget) || 0,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        targetAudience: {
          industry: form.industry,
          location: form.location,
          intentLevel: form.intentLevel,
          minIntentScore: Number(form.minIntentScore) || 0,
        },
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      loadCampaigns();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to create campaign.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete campaign "${c.name}"?`)) return;
    try {
      await campaignService.deleteCampaign(c._id);
      loadCampaigns();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete campaign.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">
            Account-Based Campaigns
          </h2>
          <p className="text-sm text-muted">
            Target high-potential jewellery segments and track account progression.
          </p>
        </div>
        {canManage && (
          <Button
            variant="primary"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4 text-gold" />
            Create Campaign
          </Button>
        )}
      </div>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search campaign name or channel..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="mp-input pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Loading ABM campaigns..." />
        ) : campaigns.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="No campaigns created"
            description="Create targeted campaigns to engage specific jewellery manufacturers or retailers."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                    <th className="pb-3 pr-4">Campaign</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3 pr-4">Budget</th>
                    <th className="pb-3 pr-4">Target Audience</th>
                    <th className="pb-3 pr-4">Accounts</th>
                    {canManage && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {campaigns.map((camp) => (
                    <tr key={camp._id} className="hover:bg-canvas/60">
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/campaigns/${camp._id}`}
                          className="font-semibold text-brown-espresso hover:text-gold-dark"
                        >
                          {camp.name}
                        </Link>
                        <p className="text-xs text-muted">{camp.channel}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          tone={
                            camp.status === 'Active'
                              ? 'success'
                              : camp.status === 'Completed'
                              ? 'dark'
                              : 'neutral'
                          }
                        >
                          {camp.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4 font-data text-brown-espresso">
                        {formatCurrency(camp.budget)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted">
                        {camp.targetAudience?.industry || 'All Segments'}{' '}
                        {camp.targetAudience?.intentLevel ? `· ${camp.targetAudience.intentLevel}` : ''}
                      </td>
                      <td className="py-3.5 pr-4 font-data text-xs text-brown">
                        {camp.performance?.totalAccounts || 0} accounts (
                        {camp.performance?.convertedCount || 0} converted)
                      </td>
                      {canManage && (
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(camp)}
                            className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                            title="Delete campaign"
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
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create ABM Campaign">
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Campaign Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Q4 Bridal Chain HUID Suite Outreach"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Channel"
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={CAMPAIGN_STATUSES}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Budget (INR)"
              type="number"
              min="0"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
            <Select
              label="Target Jewellery Segment"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            >
              <option value="">All Segments</option>
              {JEWELLERY_SEGMENTS.map((seg) => (
                <option key={seg} value={seg}>
                  {seg}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Minimum Intent Tier"
              value={form.intentLevel}
              onChange={(e) => setForm({ ...form, intentLevel: e.target.value })}
            >
              <option value="">Any Intent Level</option>
              {INTENT_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </Select>
            <Input
              label="Target City / Region"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Mumbai / Jaipur / Surat"
            />
          </div>
          <div>
            <label className="mp-label">Description</label>
            <textarea
              rows={3}
              className="mp-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Campaign'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
