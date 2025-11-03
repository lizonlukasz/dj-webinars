export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  stock: number;
  category: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  error?: string;
  message?: string;
}

