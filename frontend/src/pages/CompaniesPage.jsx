import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Building2, Edit3, Plus, Search } from 'lucide-react';
import * as companyService from '../services/companyService';
import * as userService from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import {
  COMPANY_SIZES,
  INTENT_LEVELS,
  JEWELLERY_SEGMENTS,
  ROLES,
} from '../utils/constants';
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
import IntentBadge from '../components/domain/IntentBadge';

const EMPTY_FORM = {
  name: '',
  domain: '',
  industry: JEWELLERY_SEGMENTS[0],
  location: '',
  size: '11-50',
  annualRevenue: '',
  status: 'active',
  assignedTo: '',
  notes: '',
};

export default function CompaniesPage() {
  const { user } = useAuth();
  const canManage = user?.role === ROLES.ADMIN || user?.role === ROLES.SALES_MANAGER;

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [reps, setReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    industry: '',
    intentLevel: '',
    size: '',
    sortBy: 'intentScore',
    sortOrder: 'desc',
    page: 1,
  });

  const debouncedSearch = useDebounce(filters.search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await companyService.listCompanies({
        page: filters.page,
        limit: 10,
        search: debouncedSearch || undefined,
        industry: filters.industry || undefined,
        intentLevel: filters.intentLevel || undefined,
        size: filters.size || undefined,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });
      setCompanies(result.companies || []);
      setPagination(result.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch companies.'));
    } finally {
      setLoading(false);
    }
  }, [
    filters.page,
    debouncedSearch,
    filters.industry,
    filters.intentLevel,
    filters.size,
    filters.sortBy,
    filters.sortOrder,
  ]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  useEffect(() => {
    if (!canManage) return;
    userService
      .listUsers({ limit: 100 })
      .then((res) => setReps(res.users || []))
      .catch(() => setReps([]));
  }, [canManage]);

  const openCreateModal = () => {
    setEditingCompany(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (comp) => {
    setEditingCompany(comp);
    setForm({
      name: comp.name || '',
      domain: comp.domain || '',
      industry: comp.industry || JEWELLERY_SEGMENTS[0],
      location: comp.location || '',
      size: comp.size || '11-50',
      annualRevenue: comp.annualRevenue ?? '',
      status: comp.status || 'active',
      assignedTo: comp.assignedTo?._id || '',
      notes: comp.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.industry.trim() || !form.location.trim()) {
      setFormError('Company name, industry segment, and location are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        annualRevenue: Number(form.annualRevenue) || 0,
        assignedTo: form.assignedTo || null,
      };

      if (editingCompany) {
        await companyService.updateCompany(editingCompany._id, payload);
      } else {
        await companyService.createCompany(payload);
      }
      setModalOpen(false);
      loadCompanies();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to save company.'));
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (comp) => {
    if (!window.confirm(`Archive "${comp.name}"?`)) return;
    try {
      await companyService.deleteCompany(comp._id, false);
      loadCompanies();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to archive company.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">
            Jewellery Companies
          </h2>
          <p className="text-sm text-muted">
            Track manufacturer, wholesale, and luxury retail prospects with live buying intent.
          </p>
        </div>
        {canManage && (
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="h-4 w-4 text-gold" />
            Add Company
          </Button>
        )}
      </div>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search name, domain, city..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
              className="mp-input pl-9"
            />
          </div>

          <Select
            value={filters.industry}
            onChange={(e) => setFilters((f) => ({ ...f, industry: e.target.value, page: 1 }))}
          >
            <option value="">All Segments</option>
            {JEWELLERY_SEGMENTS.map((seg) => (
              <option key={seg} value={seg}>
                {seg}
              </option>
            ))}
          </Select>

          <Select
            value={filters.intentLevel}
            onChange={(e) => setFilters((f) => ({ ...f, intentLevel: e.target.value, page: 1 }))}
          >
            <option value="">All Intent Tiers</option>
            {INTENT_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl} Intent
              </option>
            ))}
          </Select>

          <Select
            value={filters.size}
            onChange={(e) => setFilters((f) => ({ ...f, size: e.target.value, page: 1 }))}
          >
            <option value="">All Sizes</option>
            {COMPANY_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz} employees
              </option>
            ))}
          </Select>

          <Select
            value={`${filters.sortBy}:${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':');
              setFilters((f) => ({ ...f, sortBy, sortOrder, page: 1 }));
            }}
          >
            <option value="intentScore:desc">Sort: Highest Intent</option>
            <option value="annualRevenue:desc">Sort: Highest Revenue</option>
            <option value="createdAt:desc">Sort: Newest Added</option>
            <option value="name:asc">Sort: Name (A–Z)</option>
          </Select>
        </div>
      </Card>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Loading jewellery accounts..." />
        ) : companies.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No matching companies found"
            description="Adjust your filters or add a new jewellery business to begin tracking."
            action={
              canManage && (
                <Button variant="primary" onClick={openCreateModal}>
                  Add First Company
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                    <th className="pb-3 pr-4">Company</th>
                    <th className="pb-3 pr-4">Segment &amp; City</th>
                    <th className="pb-3 pr-4">Intent Tier</th>
                    <th className="pb-3 pr-4">Annual Revenue</th>
                    <th className="pb-3 pr-4">Owner</th>
                    <th className="pb-3 pr-4">Last Activity</th>
                    {canManage && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {companies.map((comp) => (
                    <tr key={comp._id} className="hover:bg-canvas/60">
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/companies/${comp._id}`}
                          className="font-semibold text-brown-espresso hover:text-gold-dark"
                        >
                          {comp.name}
                        </Link>
                        {comp.domain && <p className="text-xs text-muted">{comp.domain}</p>}
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-brown-espresso">{comp.industry}</p>
                        <p className="text-xs text-muted">
                          {comp.location} · {comp.size}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <IntentBadge level={comp.intentLevel} score={comp.intentScore} />
                      </td>
                      <td className="py-3.5 pr-4 font-data text-brown-espresso">
                        {formatCurrency(comp.annualRevenue)}
                      </td>
                      <td className="py-3.5 pr-4">
                        {comp.assignedTo ? (
                          <span className="text-xs font-medium text-brown">
                            {comp.assignedTo.name}
                          </span>
                        ) : (
                          <Badge tone="neutral">Unassigned</Badge>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted">
                        {formatDate(comp.lastActivityAt)}
                      </td>
                      {canManage && (
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(comp)}
                              className="rounded-lg p-1.5 text-brown hover:bg-cream"
                              title="Edit company"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleArchive(comp)}
                              className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                              title="Archive company"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) => setFilters((f) => ({ ...f, page: nextPage }))}
            />
          </>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCompany ? 'Edit Jewellery Company' : 'Add Jewellery Company'}
      >
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Rajeshwari Gold & Jewels Pvt Ltd"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Website Domain"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder="rajeshwarigems.com"
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Mumbai, Maharashtra"
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Jewellery Segment"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              options={JEWELLERY_SEGMENTS}
            />
            <Select
              label="Company Size"
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              options={COMPANY_SIZES}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Annual Revenue (INR)"
              type="number"
              min="0"
              value={form.annualRevenue}
              onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })}
              placeholder="50000000"
            />
            <Select
              label="Assigned Sales Owner"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Unassigned</option>
              {reps.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.role})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mp-label">Notes</label>
            <textarea
              rows={3}
              className="mp-input"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Multi-showroom flagship prospect seeking HUID & karigar module..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingCompany ? 'Save Changes' : 'Create Company'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
