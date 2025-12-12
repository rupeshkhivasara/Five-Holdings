import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { styles, COLORS } from './styles';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}


export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message = 'Failed to load products. Please try again.',
  onRetry,
}) => {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>⚠️ Oops! Something went wrong</Text>
      <Text style={styles.errorMessage}>{message}</Text>
      {onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

