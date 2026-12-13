import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, Briefcase, Building2, Users } from 'lucide-react';
import * as companyService from '../services/companyService';
import { ACTIVITY_EVENT_LABELS } from '../utils/constants';
import { formatCurrency, formatDateTime, getErrorMessage } from '../utils/formatters';
import Card from '../components/common/Card';
import Loader from '../components/common/Loader';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';
import IntentBadge from '../components/domain/IntentBadge';
import EmptyState from '../components/common/EmptyState';

export default function CompanyDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await companyService.getCompanyById(id);
        if (active) setData(res);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load company details.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader label="Loading account intelligence..." />;
  if (error) return <Alert type="error" message={error} />;
  if (!data?.company) return null;

  const { company, contacts = [], leads = [], recentActivities = [] } = data;

  return (
    <div className="space-y-6">
      <Link
        to="/companies"
        className="inline-flex items-center gap-2 text-xs font-semibold text-gold-dark hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Companies
      </Link>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-serif text-2xl font-bold text-brown-espresso">{company.name}</h2>
              <IntentBadge level={company.intentLevel} score={company.intentScore} />
              <Badge tone="neutral">{company.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted">
              {company.industry} · {company.location} · Size {company.size}
            </p>
            {company.domain && (
              <p className="mt-1 text-xs text-gold-dark">{company.domain}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Annual Revenue</p>
            <p className="font-data text-xl font-bold text-brown-espresso">
              {formatCurrency(company.annualRevenue)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Owner: {company.assignedTo?.name || 'Unassigned'}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-brown">Buying Intent Score Meter</span>
            <span className="font-data font-bold text-brown-espresso">
              {company.intentScore} / 100
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream">
            <div
              className="h-full rounded-full bg-gold transition-all"
              style={{ width: `${Math.min(100, company.intentScore || 0)}%` }}
            />
          </div>
        </div>

        {company.notes && (
          <p className="mt-4 rounded-xl bg-canvas p-3.5 text-sm text-brown">{company.notes}</p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Key Stakeholders" subtitle="Associated contacts at this jewellery company">
          {contacts.length > 0 ? (
            <div className="divide-y divide-cream">
              {contacts.map((c) => (
                <div key={c._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-semibold text-brown-espresso">
                      {c.firstName} {c.lastName}{' '}
                      {c.isPrimary && <Badge tone="gold">Primary</Badge>}
                    </p>
                    <p className="text-xs text-muted">
                      {c.designation || 'Stakeholder'} · {c.email}
                    </p>
                  </div>
                  <span className="text-xs text-brown">{c.phone || '—'}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No contacts recorded"
              description="Add a decision-maker in the Contacts page."
            />
          )}
        </Card>

        <Card title="Active Sales Leads" subtitle="Pipeline opportunities for this account">
          {leads.length > 0 ? (
            <div className="divide-y divide-cream">
              {leads.map((lead) => (
                <div key={lead._id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      to={`/leads/${lead._id}`}
                      className="font-semibold text-brown-espresso hover:text-gold-dark"
                    >
                      {lead.title}
                    </Link>
                    <p className="text-xs text-muted">
                      Assigned to: {lead.assignedTo?.name || 'Unassigned'}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge tone={lead.stage === 'Converted' ? 'success' : 'gold'}>
                      {lead.stage}
                    </Badge>
                    <p className="mt-1 font-data text-xs font-semibold text-brown-espresso">
                      {formatCurrency(lead.estimatedValue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No active leads yet"
              description="Create a lead in Leads Pipeline when ready for outreach."
            />
          )}
        </Card>
      </div>

      <Card title="Company Website Activity Timeline" subtitle="Tracked Aurum ERP events and intent points">
        {recentActivities.length > 0 ? (
          <div className="divide-y divide-cream">
            {recentActivities.map((act) => (
              <div key={act._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold text-brown-espresso">
                    {ACTIVITY_EVENT_LABELS[act.eventType] || act.eventType}
                  </p>
                  <p className="text-xs text-muted">
                    Page: {act.pageUrl} · Session: {act.sessionId}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone="gold">+{act.scoreAwarded} pts</Badge>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(act.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Activity}
            title="No website activities tracked yet"
            description="Simulate visits for this company from the Live Jewellery ERP Demo website."
          />
        )}
      </Card>
    </div>
  );
}
