import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 mc-panel-dark px-4 py-3 flex items-center gap-3 text-xs sm:text-sm"
    >
      <WifiOff className="w-4 h-4 text-[#ffd046] shrink-0" />
      <p className="font-bold text-[#f4efe1]">
        Offline-Modus aktiv – du kannst weiter üben, dein Fortschritt wird lokal gespeichert!
      </p>
    </div>
  );
};
