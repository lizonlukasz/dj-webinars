import type { Product, ApiResponse } from '../types';

const API_BASE_URL = '/api';

class ApiService {
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // Get all products
  async getProducts(): Promise<Product[]> {
    const response = await this.request<Product[]>('/products');
    return response.data || [];
  }

  // Get product by ID
  async getProduct(id: number): Promise<Product | null> {
    const response = await this.request<Product>(`/products/${id}`);
    return response.data || null;
  }

  // Create new product
  async createProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const response = await this.request<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    if (!response.data) {
      throw new Error('Failed to create product');
    }
    return response.data;
  }

  // Update product
  async updateProduct(id: number, product: Partial<Product>): Promise<Product> {
    const response = await this.request<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
    if (!response.data) {
      throw new Error('Failed to update product');
    }
    return response.data;
  }

  // Delete product
  async deleteProduct(id: number): Promise<void> {
    await this.request<Product>(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Get products by category
  async getProductsByCategory(category: string): Promise<Product[]> {
    const response = await this.request<Product[]>(`/products/category/${category}`);
    return response.data || [];
  }
}

export const apiService = new ApiService();

