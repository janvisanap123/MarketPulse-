import { useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { formatDateTime } from '../utils/formatters';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';

export default function NotificationsPage() {
  const { notifications, unreadCount, fetchNotifications, markRead, markAllRead } = useSocket();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-brown-espresso">Notifications</h2>
          <p className="text-sm text-muted">
            Persistent alerts delivered in real time via Socket.IO ({unreadCount} unread).
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 text-gold-dark" />
            Mark All as Read
          </Button>
        )}
      </div>

      <Card>
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="High-intent alerts, lead assignments, and overdue task reminders appear here automatically."
          />
        ) : (
          <div className="divide-y divide-cream">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`flex flex-wrap items-center justify-between gap-4 py-4 ${
                  n.isRead ? 'opacity-75' : 'bg-cream/30 -mx-4 px-4 rounded-xl'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-brown-espresso">{n.title}</p>
                    {!n.isRead && <Badge tone="gold">Unread</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-brown">{n.message}</p>
                  <p className="mt-1 text-xs text-muted">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <Button variant="secondary" size="sm" onClick={() => markRead(n._id)}>
                    Mark Read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
