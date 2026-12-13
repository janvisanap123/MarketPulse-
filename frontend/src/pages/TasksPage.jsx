import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Plus, Trash2 } from 'lucide-react';
import * as taskService from '../services/taskService';
import * as userService from '../services/userService';
import * as companyService from '../services/companyService';
import { useAuth } from '../hooks/useAuth';
import { ROLES, TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants';
import { formatDate, getErrorMessage } from '../utils/formatters';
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
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  assignedTo: '',
  company: '',
};

export default function TasksPage() {
  const { user } = useAuth();
  const isManagerOrAdmin = user?.role === ROLES.ADMIN || user?.role === ROLES.SALES_MANAGER;

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await taskService.listTasks({
        page,
        limit: 10,
        status: statusFilter || undefined,
      });
      setTasks(res.tasks || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch tasks.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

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
    if (!form.title.trim() || !form.dueDate) {
      setFormError('Task title and due date are required.');
      return;
    }

    setSaving(true);
    try {
      await taskService.createTask({
        ...form,
        assignedTo: isManagerOrAdmin ? form.assignedTo || user._id : user._id,
        company: form.company || null,
      });
      setModalOpen(false);
      setForm(EMPTY_FORM);
      loadTasks();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to create task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskService.updateTask(taskId, { status });
      loadTasks();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update task status.'));
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await taskService.deleteTask(task._id);
      loadTasks();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete task.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">Follow-Up Tasks</h2>
          <p className="text-sm text-muted">
            Manage outreach deadlines; overdue tasks trigger automatic alerts.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm(EMPTY_FORM);
            setFormError('');
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4 text-gold" />
          New Task
        </Button>
      </div>

      <Card padding="p-4">
        <div className="max-w-xs">
          <Select
            label="Filter by Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Alert type="error" message={error} />

      <Card>
        {loading ? (
          <Loader label="Checking follow-up schedule..." />
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks scheduled"
            description="Create a follow-up task to stay on top of high-intent buyers."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-cream text-xs uppercase tracking-wider text-muted">
                    <th className="pb-3 pr-4">Task</th>
                    <th className="pb-3 pr-4">Company</th>
                    <th className="pb-3 pr-4">Priority</th>
                    <th className="pb-3 pr-4">Due Date</th>
                    <th className="pb-3 pr-4">Assignee</th>
                    <th className="pb-3 pr-4">Status</th>
                    {isManagerOrAdmin && <th className="pb-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-canvas/60">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-brown-espresso">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-muted">{task.description}</p>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-brown">
                        {task.company?.name || 'General'}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          tone={
                            task.priority === 'High'
                              ? 'danger'
                              : task.priority === 'Medium'
                              ? 'gold'
                              : 'neutral'
                          }
                        >
                          {task.priority}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4 font-data text-xs text-brown-espresso">
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-brown">
                        {task.assignedTo?.name || '—'}
                      </td>
                      <td className="py-3.5 pr-4">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task._id, e.target.value)}
                          className={`mp-input max-w-[140px] py-1 text-xs font-medium ${
                            task.status === 'Overdue' ? 'border-red-400 text-red-700' : ''
                          }`}
                        >
                          {TASK_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      {isManagerOrAdmin && (
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(task)}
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
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Follow-Up Task">
        <Alert type="error" message={formError} className="mb-4" />
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Task Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Schedule Karigar Module Walkthrough"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              required
            />
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={TASK_PRIORITIES}
            />
          </div>
          <Select
            label="Related Company (Optional)"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
          >
            <option value="">None</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          {isManagerOrAdmin && (
            <Select
              label="Assign To"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Myself ({user?.name})</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </Select>
          )}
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
              {saving ? 'Saving...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
