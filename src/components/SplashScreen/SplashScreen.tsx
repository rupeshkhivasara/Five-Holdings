import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { COLORS } from '../ProductList/styles';


interface SplashScreenProps {
  onFinish?: () => void;
  minDuration?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  minDuration = 2000,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    const animationDuration = 1000;
    const remainingTime = Math.max(0, minDuration - animationDuration);

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        onFinish?.();
      });
    }, animationDuration + remainingTime);

    return () => {
      clearTimeout(timer);
    };
  }, [fadeAnim, scaleAnim, rotateAnim, minDuration, onFinish]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '9deg'],
  });

  return (
    <Animated.View
      style={[
        splashStyles.container,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      <Animated.View
        style={[
          splashStyles.content,
          {
            transform: [
              { scale: scaleAnim },
              { rotate },
            ],
          },
        ]}
      >
        <View style={splashStyles.logoContainer}>
          <Text style={splashStyles.logo}>🛍️</Text>
        </View>

        <Text style={splashStyles.appName}>Five Holdings</Text>
        
        <Text style={splashStyles.tagline}>Product Discovery</Text>
      </Animated.View>

      <View style={splashStyles.loadingContainer}>
        <Animated.View
          style={[
            splashStyles.loadingDot,
            {
              opacity: fadeAnim,
            },
          ]}
        />
        <Animated.View
          style={[
            splashStyles.loadingDot,
            {
              opacity: fadeAnim,
            },
          ]}
        />
        <Animated.View
          style={[
            splashStyles.loadingDot,
            {
              opacity: fadeAnim,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
};

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    fontSize: 80,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#E0E7FF',
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flexDirection: 'row',
    marginTop: 48,
    gap: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});

