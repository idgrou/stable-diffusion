import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function Settings() {
  const { user } = useAuthStore();

  const { data: org, isLoading } = useQuery({
    queryKey: ['organization'],
    queryFn: () => api.get('/organization').then(r => r.data.data),
  });

  const { data: members } = useQuery({
    queryKey: ['members'],
    queryFn: () => api.get('/organization/members').then(r => r.data.data),
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500 mt-0.5">Manage your organization and account settings</p>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Organization</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
            <p className="text-sm font-medium text-gray-900">{org?.name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Plan</label>
            <span className="badge badge-blue">{org?.plan || 'FREE'}</span>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Slug</label>
            <p className="text-sm text-gray-700 font-mono">{org?.slug}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Created</label>
            <p className="text-sm text-gray-700">{org?.createdAt ? new Date(org.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Your Profile</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
            <p className="text-sm text-gray-700">{user?.email}</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
            <span className="badge badge-purple">{user?.role}</span>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Team Members ({members?.length || 0})</h3>
        <div className="divide-y divide-gray-100">
          {members?.map((member: { id: string; name: string; email: string; role: string; lastLoginAt?: string }) => (
            <div key={member.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-sm font-medium">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{member.name}</p>
                  <p className="text-xs text-gray-500">{member.email}</p>
                </div>
              </div>
              <span className="badge badge-gray text-xs">{member.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Platform Configuration</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span>Autonomous agents</span>
            <span className={(org?.settings as { autonomousActionsEnabled?: boolean })?.autonomousActionsEnabled ? 'badge badge-green' : 'badge badge-gray'}>
              {(org?.settings as { autonomousActionsEnabled?: boolean })?.autonomousActionsEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span>Content approval required</span>
            <span className={(org?.settings as { contentApprovalRequired?: boolean })?.contentApprovalRequired ? 'badge badge-yellow' : 'badge badge-green'}>
              {(org?.settings as { contentApprovalRequired?: boolean })?.contentApprovalRequired ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span>Timezone</span>
            <span className="text-gray-900 font-medium">{(org?.settings as { defaultTimezone?: string })?.defaultTimezone || 'UTC'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
