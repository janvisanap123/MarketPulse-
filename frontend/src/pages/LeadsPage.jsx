import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Plus, Search, Trash2 } from 'lucide-react';
import * as leadService from '../services/leadService';
import * as companyService from '../services/companyService';
import * as userService from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { LEAD_STAGES, ROLES } from '../utils/constants';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Badge from '../components/common/Badge';

const EMPTY_FORM = {
  title: '',
  company: '',
  assignedTo: '',
  stage: 'New',
  estimatedValue: '',
  source: 'Website Tracking',
  followUpDate: '',
  initialNote: '',
};

const stageTone = (stage) => {
  if (stage === 'Converted') return 'success';
  if (stage === 'Lost') return 'danger';
  if (stage === 'Negotiation' || stage === 'Proposal') return 'gold';
  return 'neutral';
};

export default function LeadsPage() {
  const { user } = useAuth();
  const isManagerOrAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.SALES_MANAGER;

  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await leadService.listLeads({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        stage: stageFilter || undefined,
      });
      setLeads(res.leads || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch leads.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, stageFilter]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    companyService
      .listCompanies({ limit: 100 })
      .then((res) => setCompanies(res.companies || []))
      .catch(() => setCompanies([]));

    if (isManagerOrAdmin) {
      userService
        .listUsers({ limit: 100 })
        .then((res) => setUsers(res.users || []))
        .catch(() => setUsers([]));
    }
  }, [isManagerOrAdmin]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.company) {
      setFormError('Lead title and company are required.');
      return;
    }

    setSaving(true);
    try {
      await leadService.createLead({
        ...form,
        estimatedValue: Number(form.estimatedValue) || 0,
        assignedTo: isManagerOrAdmin ? form.assignedTo || null : undefined,
        followUpDate: form.followUpDate || null,
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      loadLeads();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to create lead.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`Delete lead "${lead.title}"?`)) return;
    try {
      await leadService.deleteLead(lead._id);
      loadLeads();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete lead.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">
            Sales Leads Pipeline
          </h2>
          <p className="text-sm text-muted">
            Track qualified ERP evaluations from initial discovery through contract conversion.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm({ ...EMPTY_FORM, company: companies[0]?._id || '' });
            setFormError('');
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 text-gold" />
          New Lead
        </Button>
      </div>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search lead title or source..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="mp-input pl-9"
            />
          </div>
          <Select
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Pipeline Stages</option>
            {LEAD_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Loading sales pipeline..." />
        ) : leads.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No leads in this view"
            description="Create a new lead linked to an active jewellery company."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                    <th className="pb-3 pr-4">Lead Opportunity</th>
                    <th className="pb-3 pr-4">Company</th>
                    <th className="pb-3 pr-4">Stage</th>
                    <th className="pb-3 pr-4">Est. Deal Value</th>
                    <th className="pb-3 pr-4">Assigned Rep</th>
                    <th className="pb-3 pr-4">Follow-Up</th>
                    {isManagerOrAdmin && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-canvas/60">
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/leads/${lead._id}`}
                          className="font-semibold text-brown-espresso hover:text-gold-dark"
                        >
                          {lead.title}
                        </Link>
                        <p className="text-xs text-muted">{lead.source}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-brown">{lead.company?.name || '—'}</td>
                      <td className="py-3.5 pr-4">
                        <Badge tone={stageTone(lead.stage)}>{lead.stage}</Badge>
                      </td>
                      <td className="py-3.5 pr-4 font-data text-brown-espresso">
                        {formatCurrency(lead.estimatedValue)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-brown">
                        {lead.assignedTo?.name || 'Unassigned'}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted">
                        {formatDate(lead.followUpDate)}
                      </td>
                      {isManagerOrAdmin && (
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(lead)}
                            className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                            title="Delete lead"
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Sales Lead">
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Lead Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Enterprise Multi-Showroom ERP Rollout"
            required
          />
          <Select
            label="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            required
          >
            <option value="">Select company</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Stage"
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
              options={LEAD_STAGES}
            />
            <Input
              label="Estimated Value (INR)"
              type="number"
              min="0"
              value={form.estimatedValue}
              onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
              placeholder="850000"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Follow-Up Date"
              type="date"
              value={form.followUpDate}
              onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
            />
            <Input
              label="Source"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
          </div>
          {isManagerOrAdmin && (
            <Select
              label="Assign Representative"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </Select>
          )}
          <div>
            <label className="mp-label">Initial Qualification Note</label>
            <textarea
              rows={3}
              className="mp-input"
              value={form.initialNote}
              onChange={(e) => setForm({ ...form, initialNote: e.target.value })}
              placeholder="Interested in karigar loss tracking and HUID reconciliation..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
