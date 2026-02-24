import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SparklesIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';
import { contentApi } from '../../services/contentApi';
import { useUiStore } from '../../stores/uiStore';
import { extractError } from '../../services/api';

const CONTENT_TYPES = [
  { value: 'ARTICLE', label: '📝 Long-form Article' },
  { value: 'SOCIAL_POST', label: '📱 Social Post' },
  { value: 'VIDEO_SCRIPT', label: '🎬 Video Script' },
  { value: 'EMAIL', label: '📧 Email Newsletter' },
  { value: 'AD_COPY', label: '📣 Ad Copy' },
  { value: 'IMAGE_PROMPT', label: '🎨 Image Prompt' },
];

const AI_MODELS = [
  { value: 'gpt-4-turbo-preview', label: 'GPT-4 Turbo (Best Quality)' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (Fastest)' },
  { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet' },
  { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku (Budget)' },
];

export function ContentCreator() {
  const queryClient = useQueryClient();
  const { addNotification } = useUiStore();
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    type: 'SOCIAL_POST',
    prompt: '',
    aiModel: 'gpt-4-turbo-preview',
    tone: 'professional',
    wordCount: 2000,
    focusKeyword: '',
    includeHashtags: false,
    includeSeo: false,
  });
  const [recommendations, setRecommendations] = useState<Array<{ type: string; question?: string; suggestion: string; reasoning: string }>>([]);
  const [generatedContent, setGeneratedContent] = useState<{ id: string; title: string; body: string; metadata: Record<string, unknown> } | null>(null);

  const generateMutation = useMutation({
    mutationFn: () => contentApi.generate({
      type: form.type,
      prompt: form.prompt,
      aiModel: form.aiModel,
      options: {
        tone: form.tone as 'professional',
        wordCount: form.type === 'ARTICLE' ? form.wordCount : undefined,
        focusKeyword: form.focusKeyword || undefined,
        includeHashtags: form.includeHashtags,
        includeSeo: form.includeSeo,
      },
    }),
    onSuccess: (data) => {
      setGeneratedContent(data);
      queryClient.invalidateQueries({ queryKey: ['content'] });
      addNotification({ type: 'success', title: 'Content generated!', message: `${(data.metadata as { wordCount?: number }).wordCount || 0} words created` });
    },
    onError: (err) => {
      addNotification({ type: 'error', title: 'Generation failed', message: extractError(err) });
    },
  });

  const getRecommendations = async () => {
    if (!form.prompt || !form.type) return;
    try {
      const recs = await contentApi.getRecommendations(form.prompt, form.type);
      setRecommendations(recs);
    } catch {
      // silently fail
    }
  };

  const copyToClipboard = async () => {
    if (!generatedContent) return;
    await navigator.clipboard.writeText(generatedContent.body);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="space-y-5">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <SparklesIcon className="w-4 h-4 text-brand-600" />
            Content Generator
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Content Type</label>
              <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {CONTENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">AI Model</label>
              <select className="input" value={form.aiModel} onChange={e => setForm(p => ({ ...p, aiModel: e.target.value }))}>
                {AI_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Describe what you want to create</label>
              <textarea
                className="input resize-none"
                rows={4}
                value={form.prompt}
                onChange={e => setForm(p => ({ ...p, prompt: e.target.value }))}
                placeholder="e.g. Write a LinkedIn post about the benefits of remote work for software developers..."
                onBlur={getRecommendations}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tone</label>
                <select className="input" value={form.tone} onChange={e => setForm(p => ({ ...p, tone: e.target.value }))}>
                  {['professional', 'casual', 'humorous', 'educational', 'persuasive'].map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              {form.type === 'ARTICLE' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Word Count</label>
                  <input type="number" className="input" value={form.wordCount} min={500} max={10000} onChange={e => setForm(p => ({ ...p, wordCount: parseInt(e.target.value) }))} />
                </div>
              )}
            </div>

            {form.type === 'ARTICLE' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">SEO Focus Keyword (optional)</label>
                <input className="input" value={form.focusKeyword} onChange={e => setForm(p => ({ ...p, focusKeyword: e.target.value }))} placeholder="e.g. remote work productivity" />
              </div>
            )}

            <div className="flex items-center gap-4">
              {form.type === 'SOCIAL_POST' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded text-brand-600" checked={form.includeHashtags} onChange={e => setForm(p => ({ ...p, includeHashtags: e.target.checked }))} />
                  <span className="text-sm text-gray-700">Include hashtags</span>
                </label>
              )}
              {form.type === 'ARTICLE' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded text-brand-600" checked={form.includeSeo} onChange={e => setForm(p => ({ ...p, includeSeo: e.target.checked }))} />
                  <span className="text-sm text-gray-700">Generate SEO data</span>
                </label>
              )}
            </div>

            <button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending || !form.prompt.trim()}
              className="btn-primary w-full py-2.5 gap-2"
            >
              <SparklesIcon className="w-4 h-4" />
              {generateMutation.isPending ? 'Generating...' : 'Generate Content'}
            </button>
          </div>
        </div>

        {recommendations.length > 0 && (
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">✨ AI Recommendations</h3>
            <div className="space-y-3">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="p-3 bg-brand-50 rounded-lg border border-brand-100">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-medium text-brand-700 px-1.5 py-0.5 bg-brand-100 rounded capitalize">
                      {rec.type}
                    </span>
                  </div>
                  {rec.question && <p className="text-sm text-gray-700 mt-2 font-medium">💬 {rec.question}</p>}
                  <p className="text-sm text-gray-600 mt-1.5">{rec.suggestion}</p>
                  <p className="text-xs text-gray-500 mt-1 italic">{rec.reasoning}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Generated Content</h3>
          {generatedContent && (
            <button onClick={copyToClipboard} className="btn-secondary text-xs px-3 py-1.5 gap-1.5">
              {copied ? <CheckIcon className="w-3.5 h-3.5 text-green-600" /> : <ClipboardDocumentIcon className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>

        {generateMutation.isPending ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-10 h-10 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4" />
            <p className="text-sm text-gray-600 font-medium">AI is generating your content...</p>
            <p className="text-xs text-gray-400 mt-1">This may take 10-30 seconds</p>
          </div>
        ) : generatedContent ? (
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">{generatedContent.title}</h4>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span>{(generatedContent.metadata as { wordCount?: number }).wordCount || 0} words</span>
                <span>~{(generatedContent.metadata as { readingTime?: number }).readingTime || 0} min read</span>
              </div>
            </div>
            <div className="max-h-[500px] overflow-y-auto scrollbar-thin">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                {generatedContent.body}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
            <SparklesIcon className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm font-medium">Your generated content will appear here</p>
            <p className="text-xs mt-1">Fill in the form and click Generate</p>
          </div>
        )}
      </div>
    </div>
  );
}
