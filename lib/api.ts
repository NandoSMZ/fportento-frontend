import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

function getTokenFromCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false, // cross-origin: send token as Authorization header instead
});

// Attach JWT as Bearer header on every request
api.interceptors.request.use((config) => {
  const token = getTokenFromCookie();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      document.cookie = 'token=; Max-Age=0; path=/; SameSite=Lax';
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    api.post<{ access_token: string; user: { username: string; role: string } }>(
      '/auth/login',
      { username, password },
    ),
};

// ─── Categories ──────────────────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export const categoriesApi = {
  getAll: () => api.get<Category[]>('/categories'),
  create: (name: string) => api.post<Category>('/categories', { name }),
  update: (id: string, name: string) =>
    api.patch<Category>(`/categories/${id}`, { name }),
  remove: (id: string) => api.delete(`/categories/${id}`),
};

// ─── Products ────────────────────────────────────────────────────────────────
export interface Product {
  id: string;
  barcode: string;
  barcodeType: 'MANUFACTURER' | 'INTERNAL';
  name: string;
  unit: string;
  price: number;
  stock: number;
  minStock: number;
  imageUrl: string | null;
  categoryId: string;
  category: Category;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetProductsParams {
  search?: string;
  categoryId?: string;
  take?: number;
  skip?: number;
  orderBy?: string;
  order?: string;
}

export const productsApi = {
  getStats: () =>
    api.get<{ totalProducts: number; lowStockCount: number }>('/products/stats'),
  getAll: (params?: GetProductsParams) =>
    api.get<{ products: Product[]; total: number }>('/products', { params }),
  getByBarcode: (barcode: string) =>
    api.get<Product>(`/products/barcode/${barcode}`),
  getOne: (id: string) => api.get<Product>(`/products/${id}`),
  create: (data: Partial<Product> & { categoryId: string }) =>
    api.post<Product>('/products', data),
  update: (id: string, data: Partial<Product>) =>
    api.patch<Product>(`/products/${id}`, data),
  remove: (id: string) => api.delete(`/products/${id}`),
  uploadImage: (id: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<Product>(`/products/${id}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ─── Sales ───────────────────────────────────────────────────────────────────
export interface SaleItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  invoiceNumber: number;
  items: SaleItem[];
  total: number;
  soldBy: string;
  createdAt: string;
}

export interface CreateSalePayload {
  items: Array<{ productId: string; quantity: number }>;
}

export const salesApi = {
  create: (data: CreateSalePayload) => api.post<Sale>('/sales', data),
  getStats: (date: string) =>
    api.get<{ salesToday: number; totalToday: number }>('/sales/stats', { params: { date } }),
  getAll: (params?: { from?: string; to?: string; take?: number; skip?: number }) =>
    api.get<{ sales: Sale[]; total: number }>('/sales', { params }),
  getOne: (id: string) => api.get<Sale>(`/sales/${id}`),
};
