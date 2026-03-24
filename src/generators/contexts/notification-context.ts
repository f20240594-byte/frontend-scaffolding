import type { TemplateContext } from '../../utils/templates.js';

export function generateNotificationContext(context: TemplateContext): string {
  return `import React, { createContext, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  duration?: number;
}

interface NotificationContextType {
  notifications: Notification[];
  showNotification: (
    type: NotificationType,
    message: string,
    duration?: number
  ) => void;
  hideNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  let notificationCounter = 0;

  const showNotification = (
    type: NotificationType,
    message: string,
    duration = 5000
  ) => {
    const id = \`notification-\${++notificationCounter}\`;
    const newNotification = { id, type, message, duration };

    setNotifications(prev => [...prev, newNotification]);

    if (duration > 0) {
      setTimeout(() => {
        hideNotification(id);
      }, duration);
    }
  };

  const hideNotification = (id: string) => {
    setNotifications(prev =>
      prev.filter(notification => notification.id !== id)
    );
  };

  return (
    <NotificationContext.Provider
      value={{ notifications, showNotification, hideNotification }}
    >
      {children}
      <NotificationContainer
        notifications={notifications}
        onHide={hideNotification}
      />
    </NotificationContext.Provider>
  );
};

interface NotificationContainerProps {
  notifications: Notification[];
  onHide: (id: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({
  notifications,
  onHide,
}) => {
  return createPortal(
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-[calc(100%-16px)] max-w-md space-y-2 pointer-events-none">
      <div className="flex flex-col gap-2 pointer-events-auto">
        {notifications.map(({ id, type, message }) => (
          <NotificationItem
            key={id}
            type={type}
            message={message}
            onClose={() => onHide(id)}
          />
        ))}
      </div>
    </div>,
    document.body
  );
};

interface NotificationItemProps {
  type: NotificationType;
  message: string;
  onClose: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  type,
  message,
  onClose,
}) => {
  let bgColor = '';
  let textColor = '';
  let borderColor = '';
  let icon = null;

  switch (type) {
    case 'success':
      bgColor = 'bg-green-600';
      textColor = 'text-white';
      borderColor = 'border-green-500';
      icon = <CheckCircle2 className="h-5 w-5 text-white" />;
      break;
    case 'error':
      bgColor = 'bg-red-600';
      textColor = 'text-white';
      borderColor = 'border-red-500';
      icon = <AlertCircle className="h-5 w-5 text-white" />;
      break;
    case 'warning':
      bgColor = 'bg-yellow-500';
      textColor = 'text-white';
      borderColor = 'border-yellow-400';
      icon = <AlertCircle className="h-5 w-5 text-white" />;
      break;
    case 'info':
    default:
      bgColor = 'bg-blue-600';
      textColor = 'text-white';
      borderColor = 'border-blue-500';
      icon = <AlertCircle className="h-5 w-5 text-white" />;
      break;
  }

  return (
    <div
      className={\`rounded-lg border \${borderColor} p-3 sm:p-4 shadow-xl transition-all duration-300 ease-in-out transform \${bgColor} \${textColor} w-full overflow-hidden\`}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        {icon}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium break-words">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-white/80 hover:text-white"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
`;
}
