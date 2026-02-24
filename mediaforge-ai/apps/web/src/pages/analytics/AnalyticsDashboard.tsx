import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsApi } from '../../services/analyticsApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatCard } from '../../components/common/StatCard';
import { ChartBarIcon, BoltIcon, DocumentTextIcon, CpuChipIcon } from '@heroicons/react/24/outline';

const COLORS = ['#3b6ef5', '#8ab4ff', '#5a8bff', '#2a52e8', '#2240d4'];

export function AnalyticsDashboard() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: () => analyticsApi.getDashboard('30days'),
  });

  const { data: timeSeries } = useQuery({
    queryKey: ['analytics', 'timeseries', 'engagement'],
    queryFn: () => analyticsApi.getTimeSeries('engagement', 30),
  });

  const { data: contentStats } = useQuery({
    queryKey: ['analytics', 'content-stats'],
    queryFn: () => analyticsApi.getContentStats(),
  });

  const { data: usage } = useQuery({
    queryKey: ['analytics', 'usage'],
    queryFn: () => analyticsApi.getUsage(),
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Analytics</h2>
        <p className="text-sm text-gray-500 mt-0.5">Track your social media performance across all platforms</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Posts" value={(metrics?.totalPosts || 0).toLocaleString()} change="+12% this month" changeType="positive" icon={<DocumentTextIcon className="w-5 h-5" />} />
        <StatCard title="Total Reach" value={`${((metrics?.totalReach || 0) / 1000).toFixed(1)}K`} change={`+${metrics?.followerGrowthPercent || 0}% growth`} changeType="positive" icon={<ChartBarIcon className="w-5 h-5" />} />
        <StatCard title="Engagement" value={(metrics?.totalEngagement || 0).toLocaleString()} change={`${metrics?.engagementRate || 0}% rate`} changeType="positive" icon={<BoltIcon className="w-5 h-5" />} />
        <StatCard title="AI Tokens" value={`${((metrics?.aiTokensUsed || 0) / 1000).toFixed(0)}K`} change="Used this period" changeType="neutral" icon={<CpuChipIcon className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Engagement Over Time</h3>
          {timeSeries ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={timeSeries.slice(-14)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" name="Engagement" fill="#3b6ef5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-60 flex items-center justify-center"><LoadingSpinner /></div>}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Content by Type</h3>
          {contentStats?.byType ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie data={contentStats.byType} dataKey="count" nameKey="type" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                    {contentStats.byType.map((_: unknown, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {contentStats.byType.map((item: { type: string; count: number }, idx: number) => (
                  <div key={item.type} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-gray-600 text-xs">{item.type.replace('_', ' ')}</span>
                    </div>
                    <span className="font-medium text-gray-900 text-xs">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="h-48 flex items-center justify-center"><LoadingSpinner /></div>}
        </div>
      </div>

      {usage && usage.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">AI Token Usage (Monthly)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={usage}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`${(v / 1000).toFixed(0)}K tokens`, 'Usage']} />
              <Bar dataKey="tokensUsed" name="Tokens" fill="#5a8bff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
