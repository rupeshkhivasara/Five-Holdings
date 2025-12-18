import React, { useMemo } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BlurView } from '@react-native-community/blur';
import { Product, ProductsPage } from '../../types/product';
import { useProducts } from '../../hooks/useProducts';
import { styles, COLORS, SPACING, BORDER_RADIUS, TYPOGRAPHY } from './styles';

type RootStackParamList = {
  Home: undefined;
  Description: { productId: number };
};

type DescriptionRouteProp = RouteProp<RootStackParamList, 'Description'>;
type NavigationProp = StackNavigationProp<RootStackParamList>;

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

function formatRating(rating: number): string {
  return rating.toFixed(1);
}

function renderStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const roundedStars = hasHalfStar ? fullStars + 1 : fullStars;
  return '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);
}

export const ProducDescription: React.FC = () => {
  const route = useRoute<DescriptionRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { productId } = route.params;

  // Use the existing useProducts hook with enabled: false
  // This uses the SAME hook as ProductList, so it reads from the SAME cache
  // enabled: false ensures NO API calls are made
  const { data } = useProducts(false);

  // Get product from React Query cache - using exact same pattern as ProductList.tsx
  const product = useMemo(() => {
    // Same check as ProductList.tsx line 40
    if (!data) {
      console.log('No data in cache');
      return null;
    }

    // Extract pages - EXACT same pattern as ProductList.tsx lines 41-43
    const pages = (data as any).pages as ProductsPage[];
    if (!pages) {
      console.log('No pages in data');
      return null;
    }

    // Flatten all pages - EXACT same pattern as ProductList.tsx line 43
    const allProducts = pages.flatMap((page: ProductsPage) => page.products);

    console.log(`Found ${allProducts.length} products in cache. Looking for ID: ${productId}`);

    // Find the product by ID
    const foundProduct = allProducts.find((p: Product) => {
      // Handle both string and number comparison
      return p && (p.id === productId || String(p.id) === String(productId));
    });

    if (!foundProduct) {
      console.log(`Product ${productId} not found. Available IDs (first 10):`, 
        allProducts.slice(0, 10).map(p => p.id));
    }

    return foundProduct || null;
  }, [data, productId]);

  if (!product) {
    return (
      <View style={descriptionStyles.container}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="light"
          blurAmount={90}
          reducedTransparencyFallbackColor="rgba(255, 255, 255, 0.3)"
        />
        <View style={descriptionStyles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={descriptionStyles.loadingText}>
            Product not found in cache
          </Text>
          <TouchableOpacity
            style={descriptionStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={descriptionStyles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const hasDiscount = product.discountPercentage > 0;
  const discountedPrice = hasDiscount
    ? product.price * (1 - product.discountPercentage / 100)
    : product.price;

  return (
    <View style={descriptionStyles.container}>
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType="light"
        blurAmount={90}
        reducedTransparencyFallbackColor="rgba(255, 255, 255, 0.3)"
      />
      <ScrollView
        style={descriptionStyles.scrollView}
        contentContainerStyle={descriptionStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with back button */}
        <View style={descriptionStyles.header}>
          <TouchableOpacity
            style={descriptionStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={descriptionStyles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        {/* Main Image */}
        <View style={descriptionStyles.imageContainer}>
          <Image
            source={{ uri: product.thumbnail }}
            style={descriptionStyles.mainImage}
            resizeMode="cover"
          />
          {hasDiscount && (
            <View style={descriptionStyles.discountBadge}>
              <Text style={descriptionStyles.discountText}>
                {product.discountPercentage.toFixed(0)}% OFF
              </Text>
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={descriptionStyles.content}>
          <Text style={descriptionStyles.title}>{product.title}</Text>
          <Text style={descriptionStyles.brand}>{product.brand}</Text>

          {/* Rating */}
          <View style={descriptionStyles.ratingContainer}>
            <Text style={descriptionStyles.ratingStars}>
              {renderStars(product.rating)}
            </Text>
            <Text style={descriptionStyles.ratingText}>
              {formatRating(product.rating)} ({product.rating} reviews)
            </Text>
          </View>

          {/* Price */}
          <View style={descriptionStyles.priceContainer}>
            <Text style={descriptionStyles.price}>
              {formatPrice(discountedPrice)}
            </Text>
            {hasDiscount && (
              <Text style={descriptionStyles.originalPrice}>
                {formatPrice(product.price)}
              </Text>
            )}
          </View>

          {/* Description */}
          <View style={descriptionStyles.section}>
            <Text style={descriptionStyles.sectionTitle}>Description</Text>
            <Text style={descriptionStyles.description}>
              {product.description}
            </Text>
          </View>

          {/* Additional Info */}
          <View style={descriptionStyles.infoGrid}>
            <View style={descriptionStyles.infoItem}>
              <Text style={descriptionStyles.infoLabel}>Category</Text>
              <Text style={descriptionStyles.infoValue}>
                {product.category}
              </Text>
            </View>
            <View style={descriptionStyles.infoItem}>
              <Text style={descriptionStyles.infoLabel}>Stock</Text>
              <Text style={descriptionStyles.infoValue}>
                {product.stock} available
              </Text>
            </View>
          </View>

          {/* Product Images Gallery */}
          {product.images && product.images.length > 0 && (
            <View style={descriptionStyles.section}>
              <Text style={descriptionStyles.sectionTitle}>Gallery</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={descriptionStyles.galleryContainer}
              >
                {product.images.map((imageUri, index) => (
                  <Image
                    key={index}
                    source={{ uri: imageUri }}
                    style={descriptionStyles.galleryImage}
                    resizeMode="cover"
                  />
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const descriptionStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  imageContainer: {
    width: '100%',
    height: 300,
    position: 'relative',
    marginBottom: SPACING.lg,
  },
  mainImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  discountBadge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  discountText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.surface,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 24,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '700',
  },
  brand: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.md,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  ratingStars: {
    color: COLORS.rating,
    fontSize: 18,
    letterSpacing: 2,
  },
  ratingText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  price: {
    ...TYPOGRAPHY.h1,
    fontSize: 32,
    color: COLORS.text,
    fontWeight: '700',
  },
  originalPrice: {
    ...TYPOGRAPHY.h3,
    fontSize: 20,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  description: {
    ...TYPOGRAPHY.body,
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoItem: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  infoLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  infoValue: {
    ...TYPOGRAPHY.body,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
  },
  galleryContainer: {
    gap: SPACING.md,
    paddingRight: SPACING.md,
  },
  galleryImage: {
    width: 120,
    height: 120,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
});

