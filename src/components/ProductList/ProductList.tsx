import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useProducts } from '../../hooks/useProducts';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { Product, ProductsPage } from '../../types/product';
import { SearchBar } from './SearchBar';
import { ProductItem } from './ProductItem';
import { LoadingIndicator } from './LoadingIndicator';
import { ErrorMessage } from './ErrorMessage';
import { EmptyState } from './EmptyState';
import { OfflineIndicator } from './OfflineIndicator';
import { styles, COLORS, SPACING } from './styles';

const INFINITE_SCROLL_THRESHOLD = 0.5;

export const ProductList: React.FC = () => {
  const { isOnline } = useNetworkStatus();

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useProducts();   // React Query hook for fetching products with infinite scroll

  const [searchQuery, setSearchQuery] = useState('');

  const allProducts = useMemo(() => {
    if (!data) return [];
    const pages = (data as any).pages as ProductsPage[];
    if (!pages) return [];
    return pages.flatMap((page: ProductsPage) => page.products);
  }, [data]);

  const filteredProducts = useMemo(() => {  // Memoized to prevent unnecessary recalculations
    if (!searchQuery.trim()) {
      return allProducts;
    }

    const query = searchQuery.toLowerCase().trim();
    return allProducts.filter((product: Product) =>
      product.title.toLowerCase().includes(query)
    );
  }, [allProducts, searchQuery]);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (isOnline && hasNextPage && !isFetchingNextPage) {     // Only fetch if online, there are more pages, and not already fetching
      fetchNextPage();
    }
  }, [isOnline, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderProductItem = useCallback(
    ({ item }: { item: Product }) => <ProductItem product={item} />,
    []
  );

  const keyExtractor = useCallback((item: Product) => {
    return `product-${item.id}`;
  }, []);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) {
      return null;
    }

    return (
      <View style={styles.loadMoreContainer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <View style={{ height: SPACING.md }} />
      </View>
    );
  }, [isFetchingNextPage]);

  const renderEmpty = useCallback(() => {
    if (isLoading) {
      return null;
    }
    if (searchQuery.trim() && filteredProducts.length === 0) {
      return (
        <EmptyState
          message="No products found"
          submessage={`No products match "${searchQuery}"`}
        />
      );
    }
    if (!searchQuery.trim() && allProducts.length === 0) {
      return (
        <EmptyState
          message="No products available"
          submessage="Pull down to refresh"
        />
      );
    }

    return null;
  }, [isLoading, searchQuery, filteredProducts.length, allProducts.length]);

  if (isError && (isOnline || allProducts.length === 0)) {
    return (
      <View style={styles.container}>
        <OfflineIndicator isOffline={!isOnline} />
        <SearchBar onSearchChange={handleSearchChange} />
        <ErrorMessage
          message={
            !isOnline
              ? 'You\'re offline. Showing cached data.'
              : error instanceof Error
              ? error.message
              : 'Failed to load products. Please check your connection.'
          }
          onRetry={isOnline ? handleRetry : undefined}
        />
      </View>
    );
  }

  if (isLoading && !data) {
    return (
      <View style={styles.container}>
        <SearchBar onSearchChange={handleSearchChange} />
        <LoadingIndicator showSkeletons={true} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineIndicator isOffline={!isOnline} />
      
      <SearchBar onSearchChange={handleSearchChange} />

      <FlatList
        data={filteredProducts}
        renderItem={renderProductItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.contentContainer,
          filteredProducts.length === 0 && { flexGrow: 1 },
        ]}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={INFINITE_SCROLL_THRESHOLD}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]} // Android
            tintColor={COLORS.primary} // iOS
          />
        }
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        scrollEventThrottle={16}
      />
    </View>
  );
};

