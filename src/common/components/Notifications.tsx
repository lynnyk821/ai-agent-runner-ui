import { AnimatePresence, motion } from 'framer-motion';
import { useNotificationStore, type Notification } from '../../stores/notificationStore.ts';

function Icon({ type }: { type: Notification['type'] }) {
  if (type === 'success') {
    return (
      <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  );
}

const BORDER_COLOR = {
  success: 'border-emerald-500/30',
  error: 'border-red-500/30',
} as const;

export function Notifications() {
  const notifications = useNotificationStore((s) => s.notifications);
  const remove = useNotificationStore((s) => s.remove);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`flex items-start gap-2 px-3 py-2.5 rounded-lg border ${BORDER_COLOR[n.type]} bg-gray-100/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-lg`}
          >
            <Icon type={n.type} />
            <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed break-words">{n.message}</p>
            <button
              onClick={() => remove(n.id)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 shrink-0 ml-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
