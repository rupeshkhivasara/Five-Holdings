import React, { useState, useEffect, useRef } from 'react';
import { TextInput, View, StyleSheet, Platform } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { debounce } from '../../utils/debounce';
import { sanitizeSearchInput } from '../../utils/inputSanitizer';
import { styles, COLORS, SPACING, BORDER_RADIUS } from './styles';

interface SearchBarProps {

  onSearchChange: (query: string) => void;
  placeholder?: string;
}

const SEARCH_DEBOUNCE_DELAY = 300; // milliseconds

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearchChange,
  placeholder = 'Search products...',
}) => {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  const debouncedSearchRef = useRef(
    debounce((query: string) => {
      const sanitized = sanitizeSearchInput(query);
      onSearchChangeRef.current(sanitized);
    }, SEARCH_DEBOUNCE_DELAY)
  );

  useEffect(() => {
    debouncedSearchRef.current(searchQuery);
  }, [searchQuery]);

  const handleChangeText = (text: string) => { // Updates local state immediately for responsive UI
    setSearchQuery(text);
  };

  /**
   * Handle input focus
   */
  const handleFocus = () => {
    setIsFocused(true);
  };

  /**
   * Handle input blur
   */
  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <View style={[
      styles.searchContainer, 
      { 
        paddingTop: insets.top + SPACING.md,
        paddingBottom: SPACING.md,
      }
    ]}>
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType="light"
        blurAmount={10}
        reducedTransparencyFallbackColor={COLORS.surface}
      />
      
      <View style={styles.searchInputWrapper}>
        <TextInput
          style={[
            styles.searchInput,
            isFocused && styles.searchInputFocused,
          ]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing" // iOS only
          returnKeyType="search"
          maxLength={100}
        />
      </View>
    </View>
  );
};

