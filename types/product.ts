export interface Review {
  rating: number;
  comment: string;
  date?: string;
  reviewerName: string;
  reviewerEmail?: string;
}

export interface Product {
  id: number;
  title: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
  description?: string;
  images?: string[];
  reviews?: Review[];
}

export interface ProductDetail {
  id: number;
  title: string;
  description: string;
  category?: string;
  price: number;
  rating?: number;
  stock?: number;
  thumbnail?: string;
  images: string[];
  reviews: Review[];
}

export interface Category {
  slug: string;
  name: string;
}

export interface ProductFormValues {
  title: string;
  category: string;
  price: number;
  stock: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface GetProductsParams {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  sortBy?: string;
  signal?: AbortSignal;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  accessToken?: string;
  token?: string;
}
