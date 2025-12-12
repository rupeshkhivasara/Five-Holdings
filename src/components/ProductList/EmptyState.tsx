import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { styles } from './styles';

interface EmptyStateProps {
  message?: string;
  submessage?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  message = 'No products found',
  submessage = 'Try adjusting your search query',
}) => {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>🔍</Text>
      <Text style={styles.emptyText}>{message}</Text>
      <Text style={styles.emptySubtext}>{submessage}</Text>
    </View>
  );
};

