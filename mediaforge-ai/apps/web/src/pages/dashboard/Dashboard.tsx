import { useQuery } from '@tanstack/react-query';
import {
  DocumentTextIcon, UserGroupIcon, CpuChipIcon,
  MegaphoneIcon, ChartBarIcon, BoltIcon,
} from '@heroicons/react/24/outline';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsApi } from '../../services/analyticsApi';
import { StatCard } from '../../components/common/StatCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore } from '../../stores/authStore';

function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

export function Dashboard() {
  const { user } = useAuthStore();

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: () => analyticsApi.getDashboard('30days'),
  });

  const { data: timeSeries } = useQuery({
    queryKey: ['analytics', 'timeseries'],
    queryFn: () => analyticsApi.getTimeSeries('posts', 30),
  });

  const { data: topContent } = useQuery({
    queryKey: ['analytics', 'top-content'],
    queryFn: () => analyticsApi.getTopContent(5),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Here's what's happening with your social media automation
        </p>
      </div>

      {metricsLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <StatCard
            title="Content Generated"
            value={formatNumber(metrics?.contentGenerated || 0)}
            change="+12% this month"
            changeType="positive"
            icon={<DocumentTextIcon className="w-5 h-5" />}
          />
          <StatCard
            title="Total Reach"
            value={formatNumber(metrics?.totalReach || 0)}
            change="+4.7% growth"
            changeType="positive"
            icon={<ChartBarIcon className="w-5 h-5" />}
          />
          <StatCard
            title="Active Agents"
            value={metrics?.activeAgents || 0}
            change={`${metrics?.activeCampaigns || 0} campaigns running`}
            changeType="neutral"
            icon={<CpuChipIcon className="w-5 h-5" />}
          />
          <StatCard
            title="Total Engagement"
            value={formatNumber(metrics?.totalEngagement || 0)}
            change={`${metrics?.engagementRate || 0}% rate`}
            changeType="positive"
            icon={<BoltIcon className="w-5 h-5" />}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Posts Published (Last 30 Days)</h3>
          {timeSeries ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={timeSeries}>
                <defs>
                  <linearGradient id="colorPosts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b6ef5" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b6ef5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="value" name="Posts" stroke="#3b6ef5" fill="url(#colorPosts)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center">
              <LoadingSpinner />
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Top Performing Content</h3>
          <div className="space-y-3">
            {topContent?.map((post: { id: string; content: string; platform: string; likes: number; reach: number }, idx: number) => (
              <div key={post.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="flex-shrink-0 w-6 h-6 bg-brand-100 rounded-full flex items-center justify-center text-xs font-bold text-brand-700">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 line-clamp-2">{post.content}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-gray-500">{post.platform}</span>
                    <span className="text-xs text-gray-500">❤️ {post.likes}</span>
                    <span className="text-xs text-gray-500">👁 {formatNumber(post.reach)}</span>
                  </div>
                </div>
              </div>
            )) || (
              <p className="text-sm text-gray-500 text-center py-4">No content yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: 'Connect Social Accounts', desc: 'Link Twitter, LinkedIn, Instagram and more', href: '/social', icon: UserGroupIcon, color: 'bg-blue-50 text-blue-600' },
          { title: 'Create AI Agents', desc: 'Automate content creation and posting 24/7', href: '/agents', icon: CpuChipIcon, color: 'bg-purple-50 text-purple-600' },
          { title: 'Launch Campaign', desc: 'Plan and execute automated marketing campaigns', href: '/campaigns', icon: MegaphoneIcon, color: 'bg-green-50 text-green-600' },
        ].map((item) => (
          <a
            key={item.title}
            href={item.href}
            className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow"
          >
            <div className={`p-2.5 rounded-lg ${item.color}`}>
              <item.icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900">{item.title}</h4>
              <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
