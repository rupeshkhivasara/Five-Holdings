import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BlurView } from '@react-native-community/blur';
import { Product } from '../../types/product';
import { styles, COLORS, SPACING } from './styles';

type RootStackParamList = {
  Home: undefined;
  Description: { productId: number };
};

type NavigationProp = StackNavigationProp<RootStackParamList, 'Description'>;

interface ProductItemProps {
  product: Product;
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

function formatRating(rating: number): string {
  return rating.toFixed(1);
}

function renderStars(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
  
  const roundedStars = hasHalfStar ? fullStars + 1 : fullStars;
  
  return '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);
}

export const ProductItem: React.FC<ProductItemProps> = React.memo(
  ({ product }) => {
    const navigation = useNavigation<NavigationProp>();

    const handlePress = () => {
      navigation.navigate('Description', { productId: product.id });
    };

    return (
      <Pressable onPress={handlePress} style={styles.productCard}>
        <BlurView
          style={StyleSheet.absoluteFill}
          blurType="light"
          blurAmount={90}
          reducedTransparencyFallbackColor="rgba(255, 255, 255, 0.3)"
        />

        <View style={[styles.productRow]}>
          <Image
            source={{ uri: product.thumbnail }}
            style={styles.productImage}
            resizeMode="cover"
          />

          <View style={styles.productInfo}>
            {/* Title */}
            <Text style={styles.productTitle} numberOfLines={2}>
              {product.title}
            </Text>

            <Text style={styles.productDescription} numberOfLines={2}>
              {product.description}
            </Text>

            <Text style={styles.productBrand}>{product.brand}</Text>

            <View style={styles.productFooter}>
              <Text style={styles.productPrice}>
                {formatPrice(product.price)}
              </Text>

              <View style={styles.productRating}>
                <Text style={styles.ratingStars}>
                  {renderStars(product.rating)}
                </Text>
                <Text style={styles.ratingText}>
                  {formatRating(product.rating)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    );
  },

  (prevProps, nextProps) => {
    return prevProps.product.id === nextProps.product.id &&
           prevProps.product.title === nextProps.product.title &&
           prevProps.product.price === nextProps.product.price;
  }
);

ProductItem.displayName = 'ProductItem';

