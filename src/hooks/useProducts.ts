import { useInfiniteQuery, UseInfiniteQueryResult } from '@tanstack/react-query';
import { fetchProducts } from '../services/api';
import { Product, ProductsPage } from '../types/product';

export const PRODUCTS_QUERY_KEY = ['products'] as const;

const PRODUCTS_PER_PAGE = 10;

const QUERY_CONFIG = {
  maxPages: 10,   // Number of pages to keep in cache
  staleTime: 5 * 60 * 1000,
  gcTime: 10 * 60 * 1000,
  retry: 3,
  retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 30000),
};

export function useProducts(enabled: boolean = true): UseInfiniteQueryResult<ProductsPage, Error> {
  return useInfiniteQuery({
    queryKey: PRODUCTS_QUERY_KEY,
    
    queryFn: async ({ pageParam = 0 }) => {
      const response = await fetchProducts({
        limit: PRODUCTS_PER_PAGE,
        skip: pageParam,
      });

      return {
        products: response.products,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        hasMore: response.skip + response.products.length < response.total,
      };
    },

    initialPageParam: 0,

    getNextPageParam: (lastPage: ProductsPage) => {
      
      if (lastPage.hasMore) { // If there are more products, return the next skip value
        return lastPage.skip + lastPage.limit;
      }
      return undefined;
    },

    enabled, // Allow disabling the query to only read from cache
    ...QUERY_CONFIG,
  });
}

export function getAllProducts(
  queryResult: UseInfiniteQueryResult<ProductsPage, Error>
): Product[] {
  if (!queryResult.data) {
    return [];
  }

  const pages = (queryResult.data as any).pages as ProductsPage[];
  if (!pages) {
    return [];
  }

  return pages.flatMap((page: ProductsPage) => page.products);
}

