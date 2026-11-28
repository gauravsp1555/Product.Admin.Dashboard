import axiosInstance from '@/utils/axios';
import type {
  Category,
  GetProductsParams,
  Product,
  ProductDetail,
  ProductFormValues,
  ProductsResponse,
} from '@/types/product';

interface AxiosErrorWithUserMessage {
  userMessage?: string;
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
}

/**
 * Extracts a normalized user-facing message set by the shared Axios interceptor.
 */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const err = error as AxiosErrorWithUserMessage | undefined;
  return err?.userMessage || err?.response?.data?.message || fallback;
}

/**
 * Checks whether an Axios error corresponds to a specific HTTP status code.
 */
export function getApiErrorStatus(error: unknown): number | undefined {
  return (error as AxiosErrorWithUserMessage | undefined)?.response?.status;
}

/**
 * Fetches all product categories and normalizes string or object responses.
 */
export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const res = await axiosInstance.get<Array<string | Category>>('/products/categories', { signal });
  if (!Array.isArray(res.data)) {
    return [];
  }
  return res.data.map((item) =>
    typeof item === 'string'
      ? { slug: item, name: item }
      : { slug: item.slug, name: item.name }
  );
}

/**
 * Fetches a paginated, optionally searched/filtered/sorted list of products.
 */
export async function getProducts({
  page,
  limit,
  search,
  category,
  sortBy,
  signal,
}: GetProductsParams): Promise<ProductsResponse> {
  const skip = (page - 1) * limit;
  const trimmedSearch = search?.trim() || '';

  let endpoint = '/products';
  if (trimmedSearch) {
    endpoint = `/products/search?q=${encodeURIComponent(trimmedSearch)}`;
  } else if (category) {
    endpoint = `/products/category/${encodeURIComponent(category)}`;
  }

  const separator = endpoint.includes('?') ? '&' : '?';
  endpoint += `${separator}limit=${limit}&skip=${skip}`;

  if (sortBy && sortBy.includes('-')) {
    const [field, order] = sortBy.split('-');
    if (field && (order === 'asc' || order === 'desc')) {
      endpoint += `&sortBy=${encodeURIComponent(field)}&order=${encodeURIComponent(order)}`;
    }
  }

  const res = await axiosInstance.get<ProductsResponse>(endpoint, { signal });
  return res.data;
}

/**
 * Fetches full details and reviews for a single product by ID.
 */
export async function getProductById(id: string | number, signal?: AbortSignal): Promise<ProductDetail> {
  const res = await axiosInstance.get<ProductDetail>(`/products/${encodeURIComponent(String(id))}`, {
    signal,
  });
  return res.data;
}

/**
 * Sends a create-product request to DummyJSON (simulated on the backend).
 */
export async function createProduct(payload: ProductFormValues): Promise<Product> {
  const res = await axiosInstance.post<Product>('/products/add', payload);
  return res.data;
}

/**
 * Sends an update-product request to DummyJSON (simulated on the backend).
 */
export async function updateProduct(id: number, payload: ProductFormValues): Promise<Product> {
  const res = await axiosInstance.put<Product>(`/products/${id}`, payload);
  return res.data;
}

/**
 * Sends a delete-product request to DummyJSON (simulated on the backend).
 */
export async function deleteProduct(id: number): Promise<void> {
  await axiosInstance.delete(`/products/${id}`);
}
