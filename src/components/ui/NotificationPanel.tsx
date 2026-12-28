import { Bell, CheckCheck, Clock, X } from 'lucide-react';
import { AppNotification } from '../../services/dashboardData';
import { Badge } from './Badge';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}

export function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkRead,
}: NotificationPanelProps) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F1F3D]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white border-l border-[#E2E8F0] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] flex items-center justify-center">
              <Bell className="h-4.5 w-4.5 text-[#1D4ED8]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Notifications</h2>
              <p className="text-xs text-[#64748B]">
                {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Read all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
              aria-label="Close notifications"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F1F5F9]">
          {notifications.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              No notifications to show right now.
            </div>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onMarkRead(item.id)}
                className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                  item.read ? 'bg-white hover:bg-[#F8FAFC]' : 'bg-[#EFF6FF]/45 hover:bg-[#EFF6FF]/75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {!item.read && (
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-[#1D4ED8] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.message}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          tone={
                            item.category === 'approval'
                              ? 'warning'
                              : item.category === 'credit'
                                ? 'teal'
                                : 'primary'
                          }
                        >
                          {item.category}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <Clock className="h-3 w-3" />
                          {item.time}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
