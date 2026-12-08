import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Edit2, MessageSquarePlus, Trash2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { leadService } from '../services/leadService';
import { userService } from '../services/userService';
import { extractApiError } from '../services/api';
import { LEAD_STATUSES, USER_ROLES } from '../utils/constants';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getLeadStatusBadgeProps,
} from '../utils/badgeMaps';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Alert } from '../components/common/Alert';
import { StatusBadge } from '../components/common/StatusBadge';
import { IntentBadge } from '../components/domain/IntentBadge';

export function LeadDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isManagerOrAdmin =
    user?.role === USER_ROLES.ADMIN || user?.role === USER_ROLES.SALES_MANAGER;
  const canEditLead =
    isManagerOrAdmin || user?.role === USER_ROLES.SALES_REPRESENTATIVE;

  const [lead, setLead] = useState(null);
  const [salesUsers, setSalesUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [status, setStatus] = useState('New');
  const [assignedTo, setAssignedTo] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [newNote, setNewNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  useEffect(() => {
    if (!isManagerOrAdmin) return;
    userService
      .listUsers()
      .then((res) => setSalesUsers(res.users || []))
      .catch(() => {});
  }, [isManagerOrAdmin]);

  const fetchLead = useCallback(async () => {
    setIsLoading(true);
    setPageError('');
    try {
      const data = await leadService.getLeadById(id);
      const doc = data.lead;
      setLead(doc);
      setStatus(doc.status || 'New');
      setAssignedTo(doc.assignedTo?._id || doc.assignedTo || '');
      setFollowUpDate(doc.followUpDate ? String(doc.followUpDate).slice(0, 10) : '');
      setEstimatedValue(doc.estimatedValue ?? '');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load lead details.');
      setPageError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setPageError('');
    setFeedback('');
    try {
      const payload = {
        status,
        followUpDate: followUpDate || null,
        estimatedValue: estimatedValue === '' ? 0 : Number(estimatedValue),
      };
      if (isManagerOrAdmin) {
        payload.assignedTo = assignedTo || null;
      }
      const res = await leadService.updateLead(id, payload);
      setLead(res.lead);
      setFeedback('Lead progression & follow-up updated.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update lead.');
      setPageError(parsed.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    setNoteError('');
    if (!newNote.trim()) {
      setNoteError('Enter a note before submitting.');
      return;
    }
    setIsAddingNote(true);
    try {
      const res = await leadService.addNote(id, newNote.trim());
      setLead(res.lead);
      setNewNote('');
      setFeedback('Note added.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to add note.');
      setNoteError(parsed.message);
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleSaveEditedNote = async (noteId) => {
    if (!editingNoteText.trim()) return;
    try {
      const res = await leadService.updateNote(id, noteId, editingNoteText.trim());
      setLead(res.lead);
      setEditingNoteId(null);
      setEditingNoteText('');
      setFeedback('Note updated.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update note.');
      setPageError(parsed.message);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const res = await leadService.deleteNote(id, noteId);
      setLead(res.lead);
      setFeedback('Note removed.');
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete note.');
      setPageError(parsed.message);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading lead details...
        </div>
      </Card>
    );
  }

  if (pageError && !lead) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <Link to="/leads" className="mp-btn mp-btn--secondary mp-btn--sm" style={{ alignSelf: 'flex-start' }}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Leads</span>
        </Link>
        <Alert variant="error">{pageError}</Alert>
      </div>
    );
  }

  const stageBadge = getLeadStatusBadgeProps(lead.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <Link to="/leads" className="mp-btn mp-btn--secondary mp-btn--sm">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Leads</span>
        </Link>
        <StatusBadge variant={stageBadge.variant}>{stageBadge.label}</StatusBadge>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {pageError && <Alert variant="error">{pageError}</Alert>}

      <div className="mp-detail-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <Card title={lead.title} subtitle="Associated Account & Contact">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  Company
                </div>
                {lead.companyId ? (
                  <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <Link to={`/companies/${lead.companyId._id}`} style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>
                      {lead.companyId.companyName}
                    </Link>
                    <IntentBadge
                      score={lead.companyId.intentScore}
                      classification={lead.companyId.intentClassification}
                    />
                  </div>
                ) : (
                  <span>—</span>
                )}
              </div>

              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                  Primary Contact
                </div>
                {lead.contactId ? (
                  <div style={{ marginTop: '4px', fontSize: 'var(--text-sm)' }}>
                    <div style={{ fontWeight: 600 }}>
                      {lead.contactId.firstName} {lead.contactId.lastName}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {lead.contactId.designation || 'Contact'} · {lead.contactId.email}
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '4px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                    No contact linked
                  </div>
                )}
              </div>

              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                <div>Created: {formatDateTime(lead.createdAt)}</div>
                {lead.convertedAt && <div>Converted: {formatDateTime(lead.convertedAt)}</div>}
                <div>Current Value: <strong className="tabular-nums">{formatCurrency(lead.estimatedValue || 0)}</strong></div>
              </div>
            </div>
          </Card>

          <Card title="Pipeline Stage & Follow-Up">
            <form onSubmit={handleSaveDetails} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="mp-field">
                <label htmlFor="detail-lead-status" className="mp-label">
                  Lead Status
                </label>
                <select
                  id="detail-lead-status"
                  className="mp-select"
                  value={status}
                  disabled={!canEditLead}
                  onChange={(e) => setStatus(e.target.value)}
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
                  <label htmlFor="detail-lead-rep" className="mp-label">
                    Assigned Representative
                  </label>
                  <select
                    id="detail-lead-rep"
                    className="mp-select"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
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
                label="Estimated Deal Value (INR)"
                name="estimatedValue"
                type="number"
                min="0"
                disabled={!canEditLead}
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
              />

              <Input
                label="Follow-Up Date"
                name="followUpDate"
                type="date"
                leftIcon={<Calendar size={15} />}
                disabled={!canEditLead}
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />

              {canEditLead && (
                <Button type="submit" variant="primary" isLoading={isUpdating} loadingText="Updating...">
                  Save Pipeline Updates
                </Button>
              )}
            </form>
          </Card>
        </div>

        <Card
          title={`Interaction Notes (${lead.notes?.length || 0})`}
          subtitle="Document calls, demos, objections, and follow-up outcomes"
        >
          {canEditLead && (
            <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
              <div className="mp-field">
                <label htmlFor="new-lead-note" className="mp-label">
                  Add a Note
                </label>
                <textarea
                  id="new-lead-note"
                  className={`mp-textarea ${noteError ? 'mp-textarea--error' : ''}`.trim()}
                  placeholder="Write call summary, pricing feedback, or next action..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                {noteError && <p className="mp-field__error">{noteError}</p>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="primary" size="sm" isLoading={isAddingNote} loadingText="Posting...">
                  <MessageSquarePlus size={15} aria-hidden="true" />
                  <span>Add Note</span>
                </Button>
              </div>
            </form>
          )}

          {(!lead.notes || lead.notes.length === 0) ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
              No notes recorded for this lead yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[...lead.notes].reverse().map((note) => {
                const isEditing = editingNoteId === note._id;
                return (
                  <div
                    key={note._id}
                    style={{
                      padding: 'var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                        <strong>{note.createdBy?.name || 'Team Member'}</strong> ·{' '}
                        {formatDateTime(note.createdAt)}
                        {note.updatedAt ? ` (edited ${formatDate(note.updatedAt)})` : ''}
                      </div>

                      {canEditLead && !isEditing && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingNoteId(note._id);
                              setEditingNoteText(note.text);
                            }}
                            aria-label="Edit note"
                          >
                            <Edit2 size={13} aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteNote(note._id)}
                            aria-label="Delete note"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <textarea
                          className="mp-textarea"
                          value={editingNoteText}
                          onChange={(e) => setEditingNoteText(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <Button variant="secondary" size="sm" onClick={() => setEditingNoteId(null)}>
                            Cancel
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => handleSaveEditedNote(note._id)}>
                            Save Note
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 'var(--text-sm)' }}>
                        {note.text}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
