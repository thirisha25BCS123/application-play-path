import { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

/**
 * Tracks network connectivity and invokes `onReconnect` whenever the device
 * transitions from offline back to online.
 */
export function useConnectivityMonitor(onReconnect: () => void): {
  isOnline: boolean;
} {
  const [isOnline, setIsOnline] = useState(true);
  const wasOfflineRef = useRef(false);
  const callbackRef = useRef(onReconnect);

  useEffect(() => {
    callbackRef.current = onReconnect;
  }, [onReconnect]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((netState) => {
      const connected = Boolean(
        netState.isConnected && netState.isInternetReachable !== false
      );
      setIsOnline(connected);

      if (connected && wasOfflineRef.current) {
        callbackRef.current();
      }
      wasOfflineRef.current = !connected;
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return { isOnline };
}
