export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface ProductsParams { // Parameters for fetching products with pagination
  limit: number;
  skip: number;
}

export interface ProductsPage {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
  hasMore: boolean;
}

