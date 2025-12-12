// Offline indicator component to show when device is offline

import React from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { styles, COLORS, SPACING } from './styles';

interface OfflineIndicatorProps {
  isOffline: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  isOffline,
}) => {
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: isOffline ? 0 : -100,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOffline, slideAnim]);

  if (!isOffline) {
    return null;
  }

  return (
    <Animated.View
      style={[
        offlineStyles.container,
        {
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType="dark"
        blurAmount={15}
        reducedTransparencyFallbackColor={COLORS.warning}
      />
      
      <Text style={offlineStyles.text}>
        📡 You're offline. Showing cached data.
      </Text>
    </Animated.View>
  );
};

const offlineStyles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(245, 158, 11, 0.8)', // Warning color with transparency
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    overflow: 'hidden',
  },
  text: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
    zIndex: 1,
  },
});

