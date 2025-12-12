import { ProductsResponse, ProductsParams } from '../types/product';

const BASE_URL = 'https://dummyjson.com';

const REQUEST_TIMEOUT = 10000; // 10 seconds


export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isValidProductsResponse(data: unknown): data is ProductsResponse { // validates API response structure
  if (!data || typeof data !== 'object') {
    return false;
  }

  const response = data as Record<string, unknown>;
  return (
    Array.isArray(response.products) &&
    typeof response.total === 'number' &&
    typeof response.skip === 'number' &&
    typeof response.limit === 'number'
  );
}

// Creates a timeout promise that rejects after specified time

function createTimeoutPromise(timeout: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new ApiError('Request timeout', 408));
    }, timeout);
  });
}

export async function fetchProducts(
  params: ProductsParams
): Promise<ProductsResponse> {
  const { limit, skip } = params;

  // Validate parameters
  if (typeof limit !== 'number' || limit < 0 || limit > 100) {
    throw new ApiError('Invalid limit parameter');
  }
  if (typeof skip !== 'number' || skip < 0) {
    throw new ApiError('Invalid skip parameter');
  }

  // Construct URL with query parameters
  const url = `${BASE_URL}/products?limit=${limit}&skip=${skip}`;

  try {

    const response = await Promise.race([
      fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      createTimeoutPromise(REQUEST_TIMEOUT),
    ]);

    if (!response.ok) {
      throw new ApiError(
        `API request failed with status ${response.status}`,
        response.status
      );
    }

    const data = await response.json();

    if (!isValidProductsResponse(data)) {
      throw new ApiError('Invalid API response structure');
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error. Please check your connection.');
    }

    throw new ApiError('An unexpected error occurred', undefined, error);
  }
}

