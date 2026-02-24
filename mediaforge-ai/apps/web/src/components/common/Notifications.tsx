import { CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useUiStore } from '../../stores/uiStore';
import clsx from 'clsx';

const iconMap = {
  success: CheckCircleIcon,
  error: ExclamationCircleIcon,
  warning: ExclamationCircleIcon,
  info: InformationCircleIcon,
};

const colorMap = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

export function Notifications() {
  const { notifications, removeNotification } = useUiStore();

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
      {notifications.map((n) => {
        const Icon = iconMap[n.type];
        return (
          <div key={n.id} className={clsx('flex items-start gap-3 p-4 rounded-lg border shadow-md', colorMap[n.type])}>
            <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{n.title}</p>
              {n.message && <p className="text-sm mt-0.5 opacity-90">{n.message}</p>}
            </div>
            <button onClick={() => removeNotification(n.id)} className="flex-shrink-0 opacity-70 hover:opacity-100">
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
