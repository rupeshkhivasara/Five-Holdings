import React, { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator, Animated } from 'react-native';
import { styles, COLORS, SPACING } from './styles';

interface LoadingIndicatorProps {
  message?: string;
  showSkeletons?: boolean;
}

const ShimmerEffect: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(shimmerAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startAnimation();
  }, [shimmerAnim, delay]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300],
  });

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 0.3, 0.5, 0.7, 1],
    outputRange: [0, 0.4, 0.7, 0.4, 0],
  });

  return (
    <Animated.View
      style={[
        styles.skeletonShimmer,
        {
          transform: [{ translateX }],
          opacity,
          backgroundColor: 'rgba(139, 92, 246, 0.3)', // Purple shimmer matching theme
        },
      ]}
    />
  );
};

const SkeletonCard: React.FC<{ index?: number }> = React.memo(({ index = 0 }) => (
  <View style={styles.skeletonCard}>
    <ShimmerEffect delay={index * 200} />
    <View style={{ flexDirection: 'row', gap: SPACING.md }}>
      <View style={styles.skeletonImage} />
      <View style={{ flex: 1 }}>
        <View style={[styles.skeletonText, styles.skeletonTextLong, { marginBottom: SPACING.sm }]} />
        <View style={[styles.skeletonText, styles.skeletonTextShort, { marginBottom: SPACING.sm }]} />
        <View style={[styles.skeletonText, styles.skeletonTextLong, { width: '80%' }]} />
      </View>
    </View>
  </View>
));

SkeletonCard.displayName = 'SkeletonCard';

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  message = 'Loading products...',
  showSkeletons = false,
}) => {
  if (showSkeletons) {
    return (
      <View style={styles.contentContainer}>
        {[...Array(3)].map((_, index) => (
          <SkeletonCard key={index} index={index} />
        ))}
      </View>
    );
  }

  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
};

