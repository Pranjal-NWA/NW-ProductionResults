import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

import Toast from "../components/LandingPage/Toast";

interface NotificationContextValue {
  showNotification: (message: string) => void;
}

const NotificationContext =
  createContext<NotificationContextValue | undefined>(
    undefined,
  );

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [message, setMessage] =
    useState<string | null>(null);

  const showNotification = useCallback(
    (newMessage: string) => {
      setMessage(newMessage);

      window.setTimeout(() => {
        setMessage(null);
      }, 3000);
    },
    [],
  );

  const handleClose = useCallback(() => {
    setMessage(null);
  }, []);

  return (
    <NotificationContext.Provider
      value={{ showNotification }}
    >
      {children}

      {message && (
        <Toast
          message={message}
          onClose={handleClose}
        />
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotification must be used inside NotificationProvider",
    );
  }

  return context;
}