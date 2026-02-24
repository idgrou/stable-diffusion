import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, LinkIcon, TrashIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { socialApi } from '../../services/socialApi';
import { useUiStore } from '../../stores/uiStore';
import { extractError } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import clsx from 'clsx';

const PLATFORM_CONFIG: Record<string, { color: string; emoji: string; label: string }> = {
  TWITTER: { color: 'bg-sky-50 text-sky-700 border-sky-200', emoji: '𝕏', label: 'Twitter/X' },
  LINKEDIN: { color: 'bg-blue-50 text-blue-700 border-blue-200', emoji: '🔗', label: 'LinkedIn' },
  FACEBOOK: { color: 'bg-indigo-50 text-indigo-700 border-indigo-200', emoji: '📘', label: 'Facebook' },
  INSTAGRAM: { color: 'bg-pink-50 text-pink-700 border-pink-200', emoji: '📸', label: 'Instagram' },
  YOUTUBE: { color: 'bg-red-50 text-red-700 border-red-200', emoji: '▶️', label: 'YouTube' },
  TIKTOK: { color: 'bg-gray-50 text-gray-700 border-gray-200', emoji: '🎵', label: 'TikTok' },
};

export function AccountManager() {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [showModal, setShowModal] = useState(false);

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['social-accounts'],
    queryFn: () => socialApi.listAccounts(),
  });

  const disconnectMutation = useMutation({
    mutationFn: (id: string) => socialApi.disconnectAccount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['social-accounts'] });
      addNotification({ type: 'success', title: 'Account disconnected' });
    },
    onError: (err) => {
      addNotification({ type: 'error', title: 'Failed to disconnect', message: extractError(err) });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Social Accounts</h2>
          <p className="text-sm text-gray-500 mt-0.5">Manage your connected social media accounts</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" />
          Connect Account
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts?.map((account: {
            id: string;
            platform: string;
            username: string;
            displayName: string;
            avatarUrl?: string;
            status: string;
            followersCount: number;
            followingCount: number;
          }) => {
            const config = PLATFORM_CONFIG[account.platform] || { color: 'bg-gray-50 text-gray-700 border-gray-200', emoji: '🌐', label: account.platform };
            return (
              <div key={account.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={clsx('px-3 py-1.5 rounded-full text-sm font-medium border', config.color)}>
                    {config.emoji} {config.label}
                  </div>
                  {account.status === 'ACTIVE' ? (
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                  ) : (
                    <ExclamationCircleIcon className="w-5 h-5 text-red-500" />
                  )}
                </div>
                <div className="flex items-center gap-3 mb-3">
                  {account.avatarUrl ? (
                    <img src={account.avatarUrl} alt="" className="w-10 h-10 rounded-full" />
                  ) : (
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-medium">
                      {account.displayName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{account.displayName}</p>
                    <p className="text-xs text-gray-500">@{account.username}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-gray-50 p-2 rounded-lg text-center">
                    <p className="text-sm font-semibold text-gray-900">{account.followersCount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Followers</p>
                  </div>
                  <div className="bg-gray-50 p-2 rounded-lg text-center">
                    <p className="text-sm font-semibold text-gray-900">{account.followingCount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Following</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm('Disconnect this account?')) disconnectMutation.mutate(account.id);
                  }}
                  className="w-full flex items-center justify-center gap-2 text-sm text-red-600 border border-red-200 hover:bg-red-50 py-2 rounded-lg transition-colors"
                >
                  <TrashIcon className="w-4 h-4" />
                  Disconnect
                </button>
              </div>
            );
          })}

          {(!accounts || accounts.length === 0) && (
            <div className="col-span-full card p-12 text-center">
              <LinkIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-medium text-gray-900">No accounts connected</h3>
              <p className="text-sm text-gray-500 mt-1 mb-4">Connect your social media accounts to start publishing</p>
              <button onClick={() => setShowModal(true)} className="btn-primary mx-auto gap-2">
                <PlusIcon className="w-4 h-4" /> Connect Account
              </button>
            </div>
          )}
        </div>
      )}

      {showModal && <ConnectAccountModal onClose={() => setShowModal(false)} />}
    </div>
  );
}

function ConnectAccountModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    platform: 'TWITTER', username: '', displayName: '', profileUrl: '',
    accessToken: 'demo_token_' + Date.now(), followersCount: 0,
  });

  const handleConnect = async () => {
    if (!form.username || !form.displayName) return;
    setIsLoading(true);
    try {
      await socialApi.connectAccount({
        platform: form.platform,
        accountId: form.username.toLowerCase().replace(/[^a-z0-9]/g, ''),
        username: form.username,
        displayName: form.displayName,
        profileUrl: form.profileUrl || `https://example.com/${form.username}`,
        accessToken: form.accessToken,
        scopes: ['read', 'write'],
        followersCount: form.followersCount,
      });
      queryClient.invalidateQueries({ queryKey: ['social-accounts'] });
      addNotification({ type: 'success', title: 'Account connected!' });
      onClose();
    } catch (err) {
      addNotification({ type: 'error', title: 'Failed to connect', message: extractError(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Connect Social Account</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Platform</label>
            <select className="input" value={form.platform} onChange={e => setForm(p => ({ ...p, platform: e.target.value }))}>
              {Object.entries(PLATFORM_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
            <input className="input" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} placeholder="@username" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Display Name</label>
            <input className="input" value={form.displayName} onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))} placeholder="John Doe" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Followers Count</label>
            <input type="number" className="input" value={form.followersCount} onChange={e => setForm(p => ({ ...p, followersCount: parseInt(e.target.value) || 0 }))} />
          </div>
          <p className="text-xs text-gray-500 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            ⚠️ In production, social accounts are connected via OAuth. This demo form allows manual entry.
          </p>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleConnect} disabled={isLoading || !form.username || !form.displayName} className="btn-primary flex-1">
            {isLoading ? 'Connecting...' : 'Connect Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
