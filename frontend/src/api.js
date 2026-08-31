const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3005';

const API_BASE_URL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers
    });

    if (response.status === 204) {
      return { success: true };
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.error || data?.message || `Server responded with status ${response.status}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Backend server is not reachable at http://localhost:5000. Please start your Node.js server.');
    }
    throw error;
  }
}

export const api = {
  // Auth endpoints
  async register(name, email, password, storeName) {
    return request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, storeName })
    });
  },

  async login(email, password) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  async logout() {
    return request('/auth/logout', {
      method: 'POST'
    });
  },

  async getMe() {
    return request('/auth/me', {
      method: 'GET'
    });
  },

  // Check if backend is alive
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE_URL}/stats`, { method: 'GET' });
      return res.ok;
    } catch {
      return false;
    }
  },

  // 1. Get all products (with optional search, category & lowStock query params)
  async getProducts(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.category && params.category !== 'All') searchParams.append('category', params.category);
    if (params.lowStock) searchParams.append('lowStock', 'true');

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/products?${queryString}` : '/products';
    return request(endpoint, { method: 'GET' });
  },

  // 2. Get single product details
  async getProductById(id) {
    return request(`/products/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  // 3. Create a new product
  async createProduct(productData) {
    return request('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  // 4. Update full product details
  async updateProduct(id, productData) {
    return request(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    });
  },

  // 5. Adjust stock (+1 or -1 or custom delta)
  async adjustStock(id, delta) {
    return request(`/products/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ delta })
    });
  },

  // 6. Delete a product
  async deleteProduct(id) {
    return request(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // 7. Get category list
  async getCategories() {
    return request('/categories', { method: 'GET' });
  },

  // 8. Get aggregated stats
  async getStats() {
    return request('/stats', { method: 'GET' });
  }
};
