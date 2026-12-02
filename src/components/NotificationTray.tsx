import React from 'react';
import { useCanteen } from '../context/CanteenContext';
import { Bell, CheckCircle2, Clock, CookingPot, Utensils, X } from 'lucide-react';

interface NotificationTrayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationTray: React.FC<NotificationTrayProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, clearAllNotifications, currentUser } = useCanteen();

  if (!isOpen) return null;

  const userNotifications = notifications.filter(
    (n) => !currentUser || n.userId === currentUser.userId
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'order_ready':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'order_preparing':
        return <CookingPot className="w-5 h-5 text-amber-500" />;
      case 'order_accepted':
        return <Clock className="w-5 h-5 text-sky-500" />;
      default:
        return <Utensils className="w-5 h-5 text-teal-600" />;
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-teal-600" />
          <span className="font-semibold text-slate-800 text-sm">Notifications</span>
          {userNotifications.length > 0 && (
            <span className="bg-teal-100 text-teal-700 text-xs px-2 py-0.5 rounded-full font-medium">
              {userNotifications.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {userNotifications.length > 0 && (
            <button
              onClick={clearAllNotifications}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              Clear all
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
        {userNotifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            No notifications yet
          </div>
        ) : (
          userNotifications.map((notif) => (
            <div
              key={notif.notificationId}
              onClick={() => markNotificationRead(notif.notificationId)}
              className={`p-3.5 flex gap-3 hover:bg-slate-50 transition cursor-pointer ${
                !notif.isRead ? 'bg-teal-50/40' : ''
              }`}
            >
              <div className="mt-0.5 p-2 bg-white rounded-xl shadow-xs border border-slate-100 h-fit">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-xs font-semibold text-slate-800 truncate">
                    {notif.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {new Date(notif.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>
                {notif.tokenNumber && (
                  <span className="inline-block mt-1 text-[10px] font-mono font-bold bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded">
                    Token #{notif.tokenNumber}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
