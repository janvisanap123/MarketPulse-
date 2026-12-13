import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { BarChart3 } from 'lucide-react';

const CHART_COLORS = ['#897C6A', '#C6A15B', '#2D211B', '#4A3024', '#A48240', '#E8D8AE'];

const EmptyChart = ({ message }) => (
  <EmptyState
    icon={BarChart3}
    title="No analytics yet"
    description={message}
  />
);

export default function DashboardCharts({ charts }) {
  const {
    intentDistribution = [],
    leadsByStage = [],
    activityTrend = [],
    industryBreakdown = [],
    campaignPerformance = [],
    salesRepPerformance = [],
  } = charts || {};

  const hasIntent = intentDistribution.some((item) => item.count > 0);
  const hasLeads = leadsByStage.some((item) => item.count > 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card title="1. Buying Intent Distribution" subtitle="Companies grouped by Low, Medium & High intent tier">
        {hasIntent ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={intentDistribution}
                  dataKey="count"
                  nameKey="level"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={96}
                  paddingAngle={4}
                >
                  {intentDistribution.map((entry, idx) => (
                    <Cell key={entry.level} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Record companies or website visitor events to see intent distribution." />
        )}
      </Card>

      <Card title="2. Lead Conversion Funnel" subtitle="Lead volume across each CRM pipeline stage">
        {hasLeads ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadsByStage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8AE" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#4A3024' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A3024' }} />
                <Tooltip />
                <Bar dataKey="count" name="Leads" fill="#C6A15B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Create leads from active jewellery companies to visualize pipeline stages." />
        )}
      </Card>

      <Card title="3. Website Visitor Intent Trend" subtitle="Daily tracked ERP website events and score points earned">
        {activityTrend.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8AE" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#4A3024' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A3024' }} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="scorePoints"
                  name="Score Points"
                  stroke="#C6A15B"
                  fill="#E8D8AE"
                  fillOpacity={0.55}
                />
                <Area
                  type="monotone"
                  dataKey="events"
                  name="Events"
                  stroke="#2D211B"
                  fill="#4A3024"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Visit pages on the Live Jewellery ERP Demo website to generate trend metrics." />
        )}
      </Card>

      <Card title="4. Jewellery Segment Breakdown" subtitle="Account count and average intent score by segment">
        {industryBreakdown.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={industryBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8AE" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#4A3024' }} />
                <YAxis
                  dataKey="industry"
                  type="category"
                  width={130}
                  tick={{ fontSize: 11, fill: '#4A3024' }}
                />
                <Tooltip />
                <Legend />
                <Bar dataKey="companies" name="Companies" fill="#4A3024" radius={[0, 6, 6, 0]} />
                <Bar dataKey="avgIntentScore" name="Avg Intent Score" fill="#C6A15B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Add companies across jewellery segments to compare segment adoption." />
        )}
      </Card>

      <Card title="5. ABM Campaign Performance" subtitle="Targeted, engaged, and converted accounts per campaign">
        {campaignPerformance.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8AE" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4A3024' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A3024' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="targeted" name="Targeted" fill="#E8D8AE" radius={[4, 4, 0, 0]} />
                <Bar dataKey="engaged" name="Engaged" fill="#C6A15B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="converted" name="Converted" fill="#2D211B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Launch campaigns and associate target companies to track engagement." />
        )}
      </Card>

      <Card title="6. Sales Representative Performance" subtitle="Assigned leads and converted accounts per representative">
        {salesRepPerformance.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesRepPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8AE" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4A3024' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A3024' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalLeads" name="Total Leads" fill="#C6A15B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="convertedLeads" name="Converted" fill="#2D211B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="Assign leads to sales representatives to view rep productivity metrics." />
        )}
      </Card>
    </div>
  );
}
