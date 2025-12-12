import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import type { NetInfoState } from '@react-native-community/netinfo';

export function useNetworkStatus() { // Network status hook to detect online/offline state

  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean>(true);

  useEffect(() => {
    if (!NetInfo) {
      console.warn('NetInfo is not available. Assuming online.');
      return;
    }

    NetInfo.fetch()
      .then((state: NetInfoState) => {
        setIsConnected(state.isConnected ?? false);
        setIsInternetReachable(state.isInternetReachable ?? false);
      })
      .catch((error) => {
        console.warn('Failed to fetch network state:', error);
        setIsConnected(true);
        setIsInternetReachable(true);
      });

    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setIsConnected(state.isConnected ?? false);
      setIsInternetReachable(state.isInternetReachable ?? false);
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const isOnline = isConnected && isInternetReachable;

  return {
    isOnline,
    isConnected,
    isInternetReachable,
  };
}

export default useNetworkStatus;

