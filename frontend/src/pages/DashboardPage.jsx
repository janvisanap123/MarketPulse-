import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  Flame,
  IndianRupee,
  Megaphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import * as analyticsService from '../services/analyticsService';
import { formatCurrency, formatDateTime, getErrorMessage } from '../utils/formatters';
import { ACTIVITY_EVENT_LABELS } from '../utils/constants';
import Card from '../components/common/Card';
import Loader from '../components/common/Loader';
import Alert from '../components/common/Alert';
import EmptyState from '../components/common/EmptyState';
import IntentBadge from '../components/domain/IntentBadge';
import DashboardCharts from '../components/charts/DashboardCharts';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await analyticsService.getDashboardAnalytics();
        if (active) setData(result);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard analytics.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Computing live MongoDB analytics..." />;
  if (error) return <Alert type="error" message={error} />;
  if (!data) return null;

  const { metrics, charts, highlights, scope } = data;

  const kpis = [
    { label: 'Total Companies', value: metrics.totalCompanies, icon: Building2 },
    { label: 'Total Contacts', value: metrics.totalContacts, icon: Users },
    { label: 'Total Leads', value: metrics.totalLeads, icon: Briefcase },
    { label: 'High-Intent Accounts', value: metrics.highIntentAccounts, icon: Flame },
    { label: 'Active Campaigns', value: metrics.activeCampaigns, icon: Megaphone },
    { label: 'Conversion Rate', value: `${metrics.conversionRate}%`, icon: TrendingUp },
    { label: 'Revenue Pipeline', value: formatCurrency(metrics.revenuePipeline), icon: IndianRupee },
    { label: 'Converted Revenue', value: formatCurrency(metrics.convertedRevenue), icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          Visibility Scope:{' '}
          <strong className="text-brown-espresso">
            {scope === 'assigned_to_user' ? 'My Assigned Accounts & Leads' : 'Organization-Wide'}
          </strong>
        </span>
        <span>All KPIs &amp; charts queried live from MongoDB aggregations</span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="mp-card p-5 transition hover:border-gold">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {item.label}
                </span>
                <div className="rounded-lg bg-cream p-2 text-gold-dark">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-data text-2xl font-bold text-brown-espresso">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* 6 Dynamic Charts */}
      <DashboardCharts charts={charts} />

      {/* Highlights Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Priority Jewellery Accounts"
          subtitle="Ranked by real-time buying intent score"
          action={
            <Link to="/companies" className="text-xs font-semibold text-gold-dark hover:underline">
              View All Companies
            </Link>
          }
        >
          {highlights?.topIntentCompanies?.length > 0 ? (
            <div className="divide-y divide-cream">
              {highlights.topIntentCompanies.map((comp) => (
                <div key={comp._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      to={`/companies/${comp._id}`}
                      className="block truncate font-semibold text-brown-espresso hover:text-gold-dark"
                    >
                      {comp.name}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {comp.industry} · {comp.location}
                    </p>
                  </div>
                  <IntentBadge level={comp.intentLevel} score={comp.intentScore} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Building2}
              title="No companies tracked yet"
              description="Add jewellery enterprises to start prioritizing accounts."
            />
          )}
        </Card>

        <Card
          title="Recent ERP Website Activities"
          subtitle="Latest buyer signals from the demonstration site"
          action={
            <Link to="/demo" className="text-xs font-semibold text-gold-dark hover:underline">
              Simulate Activity
            </Link>
          }
        >
          {highlights?.recentActivities?.length > 0 ? (
            <div className="divide-y divide-cream">
              {highlights.recentActivities.map((act) => (
                <div key={act._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-brown-espresso">
                      {act.company?.name || 'Unknown Account'}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {ACTIVITY_EVENT_LABELS[act.eventType] || act.eventType}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-data text-xs font-bold text-gold-dark">
                      +{act.scoreAwarded} pts
                    </span>
                    <p className="text-[11px] text-muted">{formatDateTime(act.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Activity}
              title="No visitor events recorded"
              description="Open the Live Jewellery ERP Demo website to record buyer behaviour."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
