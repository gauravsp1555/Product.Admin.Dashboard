import axiosInstance from '@/utils/axios';
import type { LoginCredentials, LoginResponse } from '@/types/product';

/**
 * Authenticates an admin user against DummyJSON `/auth/login`.
 */
export async function loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await axiosInstance.post<LoginResponse>('/auth/login', credentials);
  return response.data;
}
