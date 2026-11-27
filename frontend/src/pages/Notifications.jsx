import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '@/features/notifications/notificationsApi';
import { EmptyState } from '@/components/library/EmptyState';
import { Bell, CheckCheck, Film, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui';
import { formatRelativeDate } from '@/lib/formatters';
import { Link } from 'react-router-dom';
import { useToast } from '@/components/feedback/Toast';

export function Notifications() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.getNotifications,
  });

  const markAllMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast({ message: 'All notifications marked as read', type: 'info' });
    },
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#232B3E]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#181E2C] border border-[#232B3E] flex items-center justify-center text-[#F59E0B]">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#F4F6FA]">Notifications</h1>
            <p className="text-xs text-[#9CA6B8]">
              Updates from followed channels and security alerts
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllMutation.mutate()}
            leftIcon={<CheckCheck className="w-4 h-4" />}
          >
            Mark all read
          </Button>
        )}
      </div>

      {/* Notifications list */}
      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up!"
          description="You will be notified here when channels you follow premiere new videos or for security events."
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((item) => (
            <Link
              key={item.id}
              to={item.link || '#'}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all block ${
                item.read
                  ? 'bg-[#11151F]/40 border-[#232B3E]/60 text-[#9CA6B8]'
                  : 'bg-[#181E2C]/70 border-[#F59E0B]/30 text-[#F4F6FA]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-[#11151F] border border-[#232B3E] flex items-center justify-center text-[#F59E0B] flex-shrink-0 mt-0.5">
                {item.type === 'security' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <Film className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#F4F6FA]">{item.title}</h4>
                  <span className="text-[11px] text-[#9CA6B8] tabular-nums">
                    {formatRelativeDate(item.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#9CA6B8] mt-1">{item.message}</p>
              </div>

              {!item.read && (
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] flex-shrink-0 mt-2" />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
export default Notifications;
