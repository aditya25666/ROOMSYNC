import { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { Link } from 'react-router-dom';
import { 
  BellIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';

const NotificationsPage = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200">
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BellIcon className="w-8 h-8 text-gray-500" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                  <p className="text-gray-500">
                    {unreadCount > 0 ? `${unreadCount} unread` : 'You\'re all caught up!'}
                  </p>
                </div>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-all"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {loading ? (
              <div className="p-12 text-center text-gray-500">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="p-16 text-center">
                <BellIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-500">You'll see new activity here</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-6 hover:bg-gray-50 transition-all ${
                    !notification.isRead ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 pt-1">
                      {notification.isRead ? (
                        <CheckCircleIcon className="w-6 h-6 text-gray-400" />
                      ) : (
                        <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 animate-pulse" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/applications/${notification.relatedId}`}
                        className={`block font-medium hover:text-blue-600 transition-colors ${
                          notification.isRead ? 'text-gray-900' : 'text-gray-900 font-semibold'
                        }`}
                      >
                        {notification.message}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification._id)}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium ml-auto"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;