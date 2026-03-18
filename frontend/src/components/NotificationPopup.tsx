import { useState, useEffect, useRef } from 'react';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  UserPlus,
  Star,
  Store,
  ShieldCheck,
  Clock,
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'rating' | 'user' | 'store' | 'system';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', type: 'rating', title: 'New Rating', message: 'Snehal Patel rated "Cafe Mocha" 5 stars', time: '2m ago', read: false },
  { id: '2', type: 'user', title: 'New User Signup', message: 'Aarav Shah created an account', time: '15m ago', read: false },
  { id: '3', type: 'store', title: 'Store Created', message: '"Urban Bites" has been added to the platform', time: '1h ago', read: false },
  { id: '4', type: 'system', title: 'Security Update', message: 'Your password was changed successfully', time: '3h ago', read: true },
  { id: '5', type: 'rating', title: 'New Rating', message: 'Priya Desai rated "The Book Nook" 4 stars', time: '5h ago', read: true },
  { id: '6', type: 'user', title: 'New User Signup', message: 'Rohan Mehta created an account', time: '1d ago', read: true },
];

const typeConfig: Record<string, { icon: typeof Bell; bg: string; color: string }> = {
  rating: { icon: Star, bg: 'bg-amber-500/15', color: 'text-amber-400' },
  user: { icon: UserPlus, bg: 'bg-blue-500/15', color: 'text-blue-400' },
  store: { icon: Store, bg: 'bg-emerald-500/15', color: 'text-emerald-400' },
  system: { icon: ShieldCheck, bg: 'bg-purple-500/15', color: 'text-purple-400' },
};

export default function NotificationPopup() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-xl bg-surface-card border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition relative"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-accent text-surface text-[10px] font-bold flex items-center justify-center px-1">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-14 mx-2 sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:mx-0 sm:w-96 z-50">
          <div className="rounded-2xl border border-white/[0.08] bg-surface-card sm:bg-white/[0.04] backdrop-blur-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="bg-accent/15 text-accent text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[11px] text-text-muted hover:text-accent transition px-2 py-1 rounded-lg hover:bg-white/[0.04] flex items-center gap-1"
                  >
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="text-text-muted hover:text-text-secondary transition p-1 rounded-lg hover:bg-white/[0.04]"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell size={24} className="mx-auto text-text-muted mb-2 opacity-40" />
                  <p className="text-text-muted text-xs">No notifications</p>
                </div>
              ) : (
                notifications.map((n) => {
                  const config = typeConfig[n.type];
                  const Icon = config.icon;
                  return (
                    <div
                      key={n.id}
                      className={`group flex items-start gap-3 px-4 sm:px-5 py-3.5 transition hover:bg-white/[0.03] ${
                        !n.read ? 'bg-white/[0.02]' : ''
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                        <Icon size={14} className={config.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-text-primary truncate">{n.title}</p>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />}
                        </div>
                        <p className="text-[11px] text-text-secondary mt-0.5 line-clamp-2 sm:line-clamp-1">{n.message}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock size={10} className="text-text-muted" />
                          <span className="text-[10px] text-text-muted">{n.time}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 transition shrink-0">
                        {!n.read && (
                          <button
                            onClick={() => markRead(n.id)}
                            className="p-1.5 sm:p-1 rounded-md hover:bg-white/[0.06] text-text-muted hover:text-accent transition"
                            title="Mark as read"
                          >
                            <Check size={14} className="sm:w-3 sm:h-3" />
                          </button>
                        )}
                        <button
                          onClick={() => dismiss(n.id)}
                          className="p-1.5 sm:p-1 rounded-md hover:bg-white/[0.06] text-text-muted hover:text-negative transition"
                          title="Dismiss"
                        >
                          <X size={14} className="sm:w-3 sm:h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-white/[0.06] px-5 py-3">
                <button
                  onClick={() => setNotifications([])}
                  className="text-[11px] text-text-muted hover:text-text-secondary transition w-full text-center"
                >
                  Clear all notifications
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
