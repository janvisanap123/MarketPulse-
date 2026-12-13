import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Search, Trash2, Users } from 'lucide-react';
import * as contactService from '../services/contactService';
import * as companyService from '../services/companyService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { ROLES } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';
import { isValidEmail } from '../utils/validators';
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
  company: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  designation: '',
  isPrimary: false,
};

export default function ContactsPage() {
  const { user } = useAuth();
  const canCreateEdit = user?.role !== ROLES.MARKETING_MANAGER;
  const canDelete = user?.role === ROLES.ADMIN || user?.role === ROLES.SALES_MANAGER;

  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await contactService.listContacts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        company: companyFilter || undefined,
      });
      setContacts(res.contacts || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch contacts.'));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, companyFilter]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  useEffect(() => {
    companyService
      .listCompanies({ limit: 100 })
      .then((res) => setCompanies(res.companies || []))
      .catch(() => setCompanies([]));
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, company: companies[0]?._id || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      company: c.company?._id || '',
      firstName: c.firstName || '',
      lastName: c.lastName || '',
      email: c.email || '',
      phone: c.phone || '',
      designation: c.designation || '',
      isPrimary: Boolean(c.isPrimary),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.company || !form.firstName.trim() || !form.lastName.trim() || !isValidEmail(form.email)) {
      setFormError('Company, first name, last name, and a valid email are required.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await contactService.updateContact(editing._id, form);
      } else {
        await contactService.createContact(form);
      }
      setModalOpen(false);
      loadContacts();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Unable to save contact.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete contact "${c.firstName} ${c.lastName}"?`)) return;
    try {
      await contactService.deleteContact(c._id);
      loadContacts();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete contact.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">
            Stakeholder Contacts
          </h2>
          <p className="text-sm text-muted">
            Manage founders, showroom directors, and ERP decision-makers per company.
          </p>
        </div>
        {canCreateEdit && (
          <Button variant="primary" onClick={openCreate}>
            <Plus className="h-4 w-4 text-gold" />
            Add Contact
          </Button>
        )}
      </div>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search name, email, designation..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="mp-input pl-9"
            />
          </div>
          <Select
            value={companyFilter}
            onChange={(e) => {
              setCompanyFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Loading contacts..." />
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No contacts found"
            description="Create contacts linked to active jewellery companies."
            action={
              canCreateEdit && (
                <Button variant="primary" onClick={openCreate}>
                  Add First Contact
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
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Company</th>
                    <th className="pb-3 pr-4">Designation</th>
                    <th className="pb-3 pr-4">Email &amp; Phone</th>
                    {canCreateEdit && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {contacts.map((c) => (
                    <tr key={c._id} className="hover:bg-canvas/60">
                      <td className="py-3.5 pr-4 font-semibold text-brown-espresso">
                        {c.firstName} {c.lastName}{' '}
                        {c.isPrimary && <Badge tone="gold">Primary</Badge>}
                      </td>
                      <td className="py-3.5 pr-4 text-brown">{c.company?.name || '—'}</td>
                      <td className="py-3.5 pr-4 text-muted">{c.designation || '—'}</td>
                      <td className="py-3.5 pr-4">
                        <p className="text-brown-espresso">{c.email}</p>
                        <p className="text-xs text-muted">{c.phone || '—'}</p>
                      </td>
                      {canCreateEdit && (
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(c)}
                              className="rounded-lg p-1.5 text-brown hover:bg-cream"
                              title="Edit contact"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDelete(c)}
                                className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                                title="Delete contact"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Contact' : 'Add Contact'}
      >
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleSave} className="space-y-4">
          <Select
            label="Company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            required
          >
            <option value="">Select a company</option>
            {companies.map((comp) => (
              <option key={comp._id} value={comp._id}>
                {comp.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First Name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <Input
            label="Designation"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            placeholder="Managing Director / IT Head"
          />
          <label className="flex items-center gap-2 text-sm text-brown">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })}
              className="rounded border-gold text-brown-espresso focus:ring-gold"
            />
            Set as Primary Decision Maker
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Contact' : 'Create Contact'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
