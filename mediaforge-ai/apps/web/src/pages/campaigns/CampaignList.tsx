import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, MegaphoneIcon, TrashIcon, PlayIcon, PauseIcon } from '@heroicons/react/24/outline';
import { campaignApi } from '../../services/campaignApi';
import { useUiStore } from '../../stores/uiStore';
import { extractError } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import clsx from 'clsx';
import { format } from 'date-fns';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'badge-gray',
  ACTIVE: 'badge-green',
  PAUSED: 'badge-yellow',
  COMPLETED: 'badge-blue',
  CANCELLED: 'badge-red',
};

const GOAL_LABELS: Record<string, string> = {
  BRAND_AWARENESS: '📢 Brand Awareness',
  LEAD_GENERATION: '🎯 Lead Generation',
  SALES: '💰 Sales',
  COMMUNITY_GROWTH: '👥 Community Growth',
  TRAFFIC: '🚀 Traffic',
  ENGAGEMENT: '❤️ Engagement',
};

export function CampaignList() {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [showModal, setShowModal] = useState(false);

  const { data: result, isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => campaignApi.list(),
  });

  const campaigns = result?.items || [];

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => campaignApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
    onError: (err) => addNotification({ type: 'error', title: 'Update failed', message: extractError(err) }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => campaignApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      addNotification({ type: 'success', title: 'Campaign deleted' });
    },
    onError: (err) => addNotification({ type: 'error', title: 'Delete failed', message: extractError(err) }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Campaigns</h2>
          <p className="text-sm text-gray-500 mt-0.5">Plan and execute automated marketing campaigns</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : campaigns.length === 0 ? (
        <div className="card p-12 text-center">
          <MegaphoneIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-medium text-gray-900">No campaigns yet</h3>
          <p className="text-sm text-gray-500 mt-1 mb-4">Create your first marketing campaign</p>
          <button onClick={() => setShowModal(true)} className="btn-primary mx-auto gap-2">
            <PlusIcon className="w-4 h-4" /> Create Campaign
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign: {
            id: string;
            name: string;
            description: string;
            status: string;
            goalType: string;
            startDate: string;
            endDate?: string;
            targetPlatforms: string[];
            metrics: { publishedPosts: number; totalReach: number; totalEngagement: number };
            aiStrategy?: string;
          }) => (
            <div key={campaign.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={clsx('badge', STATUS_COLORS[campaign.status] || 'badge-gray')}>{campaign.status}</span>
                    <span className="text-xs text-gray-500">{GOAL_LABELS[campaign.goalType] || campaign.goalType}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
                  {campaign.description && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{campaign.description}</p>}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>📅 {format(new Date(campaign.startDate), 'MMM d, yyyy')}</span>
                    {campaign.endDate && <span>→ {format(new Date(campaign.endDate), 'MMM d, yyyy')}</span>}
                    <span>🌐 {campaign.targetPlatforms.join(', ')}</span>
                  </div>
                  {campaign.aiStrategy && (
                    <p className="text-xs text-brand-600 bg-brand-50 rounded-lg px-2.5 py-1.5 mt-2 line-clamp-2">
                      🤖 {campaign.aiStrategy}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {campaign.status === 'DRAFT' && (
                    <button
                      onClick={() => statusMutation.mutate({ id: campaign.id, status: 'ACTIVE' })}
                      className="btn-secondary text-xs px-3 py-1.5 gap-1 text-green-700 border-green-200 hover:bg-green-50"
                    >
                      <PlayIcon className="w-3.5 h-3.5" /> Start
                    </button>
                  )}
                  {campaign.status === 'ACTIVE' && (
                    <button
                      onClick={() => statusMutation.mutate({ id: campaign.id, status: 'PAUSED' })}
                      className="btn-secondary text-xs px-3 py-1.5 gap-1"
                    >
                      <PauseIcon className="w-3.5 h-3.5" /> Pause
                    </button>
                  )}
                  <button
                    onClick={() => { if (confirm('Delete campaign?')) deleteMutation.mutate(campaign.id); }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-gray-100">
                {[
                  { label: 'Posts', value: campaign.metrics?.publishedPosts || 0 },
                  { label: 'Reach', value: (campaign.metrics?.totalReach || 0).toLocaleString() },
                  { label: 'Engagement', value: campaign.metrics?.totalEngagement || 0 },
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && <CreateCampaignModal onClose={() => setShowModal(false)} />}
    </div>
  );
}

function CreateCampaignModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', goalType: 'BRAND_AWARENESS',
    platforms: ['TWITTER'], startDate: new Date().toISOString().split('T')[0],
    contentTypes: ['SOCIAL_POST'],
  });

  const handleCreate = async () => {
    if (!form.name) return;
    setIsLoading(true);
    try {
      await campaignApi.create({
        name: form.name,
        description: form.description,
        goalType: form.goalType,
        targetPlatforms: form.platforms,
        contentTypes: form.contentTypes,
        startDate: new Date(form.startDate).toISOString(),
      });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      addNotification({ type: 'success', title: 'Campaign created!' });
      onClose();
    } catch (err) {
      addNotification({ type: 'error', title: 'Failed to create campaign', message: extractError(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">New Campaign</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Campaign Name</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Q1 Brand Awareness Push" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Goal</label>
            <select className="input" value={form.goalType} onChange={e => setForm(p => ({ ...p, goalType: e.target.value }))}>
              {Object.entries(GOAL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
            <input type="date" className="input" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Campaign description" />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleCreate} disabled={isLoading || !form.name} className="btn-primary flex-1">
            {isLoading ? 'Creating...' : 'Create Campaign'}
          </button>
        </div>
      </div>
    </div>
  );
}
