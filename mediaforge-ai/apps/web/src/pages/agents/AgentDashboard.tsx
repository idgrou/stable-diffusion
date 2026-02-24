import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, PlayIcon, PauseIcon, StopIcon, TrashIcon, CpuChipIcon } from '@heroicons/react/24/outline';
import { agentApi } from '../../services/agentApi';
import { useUiStore } from '../../stores/uiStore';
import { extractError } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import clsx from 'clsx';

const AGENT_TYPE_LABELS: Record<string, string> = {
  AFFILIATE_MARKETER: 'Affiliate Marketer',
  NEWS_CURATOR: 'News Curator',
  COMMUNITY_MANAGER: 'Community Manager',
  TRAFFIC_GENERATOR: 'Traffic Generator',
  SEO_OPTIMIZER: 'SEO Optimizer',
  CONTENT_SCHEDULER: 'Content Scheduler',
};

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'badge-green',
  PAUSED: 'badge-yellow',
  ERROR: 'badge-red',
  INITIALIZING: 'badge-blue',
  STOPPED: 'badge-gray',
};

export function AgentDashboard() {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: agents, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: () => agentApi.list(),
    refetchInterval: 15000,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'start' | 'pause' | 'stop' }) => {
      if (action === 'start') return agentApi.start(id);
      if (action === 'pause') return agentApi.pause(id);
      return agentApi.stop(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
    onError: (err) => {
      addNotification({ type: 'error', title: 'Action failed', message: extractError(err) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => agentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      addNotification({ type: 'success', title: 'Agent deleted' });
    },
    onError: (err) => {
      addNotification({ type: 'error', title: 'Delete failed', message: extractError(err) });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">AI Automation Agents</h2>
          <p className="text-sm text-gray-500 mt-0.5">Deploy autonomous agents to automate your marketing 24/7</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary gap-2">
          <PlusIcon className="w-4 h-4" />
          New Agent
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : agents?.length === 0 ? (
        <div className="card p-12 text-center">
          <CpuChipIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-medium text-gray-900">No agents yet</h3>
          <p className="text-sm text-gray-500 mt-1 mb-4">Create your first AI agent to start automating</p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary mx-auto">
            <PlusIcon className="w-4 h-4 mr-1.5" />
            Create Agent
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents?.map((agent: {
            id: string;
            name: string;
            type: string;
            status: string;
            description: string;
            lastRunAt?: string;
            metrics: { totalRuns: number; successfulRuns: number; contentGenerated: number };
            configuration: { targetPlatforms: string[] };
          }) => (
            <div key={agent.id} className="card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={clsx('badge text-xs', STATUS_COLORS[agent.status] || 'badge-gray')}>
                      {agent.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{agent.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{AGENT_TYPE_LABELS[agent.type] || agent.type}</p>
                </div>
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CpuChipIcon className="w-5 h-5 text-purple-600" />
                </div>
              </div>

              {agent.description && (
                <p className="text-xs text-gray-600 line-clamp-2">{agent.description}</p>
              )}

              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'Runs', value: agent.metrics?.totalRuns || 0 },
                  { label: 'Success', value: agent.metrics?.successfulRuns || 0 },
                  { label: 'Content', value: agent.metrics?.contentGenerated || 0 },
                ].map(stat => (
                  <div key={stat.label} className="bg-gray-50 rounded-lg p-2">
                    <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                {agent.status !== 'ACTIVE' ? (
                  <button
                    onClick={() => toggleMutation.mutate({ id: agent.id, action: 'start' })}
                    className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 hover:bg-green-100 px-2.5 py-1.5 rounded-md font-medium transition-colors"
                  >
                    <PlayIcon className="w-3.5 h-3.5" /> Start
                  </button>
                ) : (
                  <button
                    onClick={() => toggleMutation.mutate({ id: agent.id, action: 'pause' })}
                    className="flex items-center gap-1.5 text-xs text-yellow-700 bg-yellow-50 hover:bg-yellow-100 px-2.5 py-1.5 rounded-md font-medium transition-colors"
                  >
                    <PauseIcon className="w-3.5 h-3.5" /> Pause
                  </button>
                )}
                <button
                  onClick={() => toggleMutation.mutate({ id: agent.id, action: 'stop' })}
                  className="flex items-center gap-1.5 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1.5 rounded-md font-medium transition-colors"
                >
                  <StopIcon className="w-3.5 h-3.5" /> Stop
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this agent?')) deleteMutation.mutate(agent.id);
                  }}
                  className="ml-auto text-gray-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50 transition-colors"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateAgentModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}

function CreateAgentModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'CONTENT_SCHEDULER',
    description: '',
    niche: '',
    platform: 'TWITTER',
  });

  const handleCreate = async () => {
    if (!formData.name) return;
    setIsLoading(true);
    try {
      await agentApi.create({
        name: formData.name,
        type: formData.type,
        description: formData.description,
        configuration: {
          contentNiches: formData.niche ? [formData.niche] : ['general'],
          targetPlatforms: [formData.platform],
          targetSocialAccountIds: [],
          postingFrequency: { postsPerDay: 3, preferredHours: [9, 12, 18], preferredDays: [1, 2, 3, 4, 5], timezone: 'UTC' },
          contentStyle: 'professional',
          autoEngagement: false,
          seoOptimization: true,
          humanEscalationThreshold: 0.75,
          maxDailyActions: 50,
          allowedActionTypes: [],
        },
      });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      addNotification({ type: 'success', title: 'Agent created successfully!' });
      onClose();
    } catch (err) {
      addNotification({ type: 'error', title: 'Failed to create agent', message: extractError(err) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Create AI Agent</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Agent Name</label>
            <input className="input" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Twitter Content Bot" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Agent Type</label>
            <select className="input" value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}>
              {Object.entries(AGENT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Target Platform</label>
            <select className="input" value={formData.platform} onChange={e => setFormData(p => ({ ...p, platform: e.target.value }))}>
              {['TWITTER', 'LINKEDIN', 'FACEBOOK', 'INSTAGRAM'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Content Niche</label>
            <input className="input" value={formData.niche} onChange={e => setFormData(p => ({ ...p, niche: e.target.value }))} placeholder="e.g. technology, fitness, finance" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (optional)</label>
            <textarea className="input resize-none" rows={2} value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} placeholder="What should this agent do?" />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleCreate} disabled={isLoading || !formData.name} className="btn-primary flex-1">
            {isLoading ? 'Creating...' : 'Create Agent'}
          </button>
        </div>
      </div>
    </div>
  );
}
