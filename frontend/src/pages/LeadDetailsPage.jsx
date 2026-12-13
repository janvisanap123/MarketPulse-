import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquarePlus } from 'lucide-react';
import * as leadService from '../services/leadService';
import * as userService from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { LEAD_STAGES, ROLES } from '../utils/constants';
import { formatCurrency, formatDate, formatDateTime, getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import Input from '../components/common/Input';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import Badge from '../components/common/Badge';

export default function LeadDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canReassign = user?.role === ROLES.ADMIN || user?.role === ROLES.SALES_MANAGER;

  const [lead, setLead] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [stage, setStage] = useState('New');
  const [assignedTo, setAssignedTo] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [noteText, setNoteText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await leadService.getLeadById(id);
        if (!active) return;
        setLead(res);
        setStage(res.stage);
        setAssignedTo(res.assignedTo?._id || '');
        setFollowUpDate(res.followUpDate ? res.followUpDate.slice(0, 10) : '');
        setEstimatedValue(res.estimatedValue ?? 0);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load lead details.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();

    if (canReassign) {
      userService
        .listUsers({ limit: 100 })
        .then((res) => setUsers(res.users || []))
        .catch(() => setUsers([]));
    }

    return () => {
      active = false;
    };
  }, [id, canReassign]);

  const handleUpdateLead = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await leadService.updateLead(id, {
        stage,
        estimatedValue: Number(estimatedValue) || 0,
        followUpDate: followUpDate || null,
        ...(canReassign ? { assignedTo: assignedTo || null } : {}),
      });
      setLead(updated);
      setMessage('Lead updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update lead.'));
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSaving(true);
    setError('');
    try {
      const updated = await leadService.addLeadNote(id, noteText.trim());
      setLead(updated);
      setNoteText('');
      setMessage('Note added.');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add note.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading lead details..." />;
  if (!lead) return <Alert type="error" message={error || 'Lead not found.'} />;

  return (
    <div className="space-y-6">
      <Link
        to="/leads"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gold-dark hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Leads Pipeline
      </Link>

      <Alert type="error" message={error} />
      <Alert type="success" message={message} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={lead.title} subtitle={`Company: ${lead.company?.name || '—'}`}>
          <div className="mb-6 flex flex-wrap gap-3 text-xs">
            <Badge tone={lead.stage === 'Converted' ? 'success' : 'gold'}>
              Stage: {lead.stage}
            </Badge>
            <Badge tone="neutral">Est. Value: {formatCurrency(lead.estimatedValue)}</Badge>
            {lead.convertedAt && (
              <Badge tone="success">Converted on {formatDate(lead.convertedAt)}</Badge>
            )}
          </div>

          <form onSubmit={handleUpdateLead} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Pipeline Stage"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              options={LEAD_STAGES}
            />
            <Input
              label="Estimated Value (INR)"
              type="number"
              min="0"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value)}
            />
            <Input
              label="Next Follow-Up Date"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
            {canReassign && (
              <Select
                label="Assigned Sales Owner"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            )}
            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Updating...' : 'Update Lead Progress'}
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Lead Notes & Discovery Log" subtitle="Record calls, demos & buyer objections">
          <form onSubmit={handleAddNote} className="mb-4 space-y-2">
            <textarea
              rows={3}
              className="mp-input"
              placeholder="Add call summary or next step..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <Button type="submit" variant="gold" size="sm" className="w-full" disabled={saving}>
              <MessageSquarePlus className="h-4 w-4" />
              Add Note
            </Button>
          </form>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {lead.notes?.length > 0 ? (
              [...lead.notes].reverse().map((note) => (
                <div key={note._id} className="rounded-xl border border-cream bg-canvas p-3">
                  <p className="text-sm text-brown-espresso">{note.text}</p>
                  <p className="mt-1.5 text-[11px] text-muted">
                    {note.createdBy?.name || 'Team Member'} · {formatDateTime(note.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted">No notes logged for this lead yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
