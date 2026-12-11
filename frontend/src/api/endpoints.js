import apiClient from './client';

export const authApi = {
  register: async ({ email, password }) => {
    const { data } = await apiClient.post('/register', { email, password });
    return data;
  },
  login: async ({ email, password }) => {
    const { data } = await apiClient.post('/login', { email, password });
    return data;
  },
};

export const productsApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/products');
    return Array.isArray(data) ? data : [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/products/${id}`);
    return data;
  },
  create: async ({ prod_name, price, category }) => {
    const { data } = await apiClient.post('/products', {
      prod_name,
      price: Number(price),
      category,
    });
    return data;
  },
  update: async (id, payload) => {
    const body = {};
    if (payload.prod_name !== undefined) body.prod_name = payload.prod_name;
    if (payload.price !== undefined) body.price = Number(payload.price);
    if (payload.category !== undefined) body.category = payload.category;
    const { data } = await apiClient.put(`/products/${id}`, body);
    return data;
  },
};

export const inventoryApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/inventory');
    return data?.inventory || [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/inventory/${id}`);
    return data;
  },
  initStock: async (id, quantity) => {
    const { data } = await apiClient.post(`/inventory/${id}`, {
      quantity: parseInt(quantity, 10),
    });
    return data;
  },
  replenishStock: async (id, quantity) => {
    const { data } = await apiClient.patch(`/inventory/${id}`, {
      quantity: parseInt(quantity, 10),
    });
    return data;
  },
};

export const customersApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/customer');
    return Array.isArray(data) ? data : [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/customer/${id}`);
    return data?.customer || data;
  },
  create: async ({ customer_name, phone, city }) => {
    const { data } = await apiClient.post('/customer', {
      customer_name,
      phone,
      city,
    });
    return data;
  },
  update: async (id, { customer_name, phone, city }) => {
    const { data } = await apiClient.put(`/customer/${id}`, {
      customer_name,
      phone,
      city,
    });
    return data;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/customer/${id}`);
    return data;
  },
};

export const ordersApi = {
  placeOrder: async ({ cust_id, product_id, quantity }) => {
    const { data } = await apiClient.post('/orders', {
      cust_id: parseInt(cust_id, 10),
      product_id: parseInt(product_id, 10),
      quantity: parseInt(quantity, 10),
    });
    return data;
  },
  getAll: async () => {
    const { data } = await apiClient.get('/orders');
    return data?.orders || [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data?.order || data;
  },
  cancel: async (id) => {
    const { data } = await apiClient.patch(`/orders/${id}/cancel`);
    return data;
  },
};

export const ridersApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/riders');
    return data?.riders || [];
  },
  getAssigned: async () => {
    const { data } = await apiClient.get('/riders/assigned');
    return data?.assigned_riders || [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/riders/${id}`);
    return data?.rider || data;
  },
};

export const deliveriesApi = {
  assign: async ({ order_id, rider_id }) => {
    const { data } = await apiClient.post('/deliveries', {
      order_id: parseInt(order_id, 10),
      rider_id: parseInt(rider_id, 10),
    });
    return data;
  },
  getAll: async () => {
    const { data } = await apiClient.get('/deliveries');
    return data?.deliveries || [];
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/deliveries/${id}`);
    return data?.delivery || data;
  },
  updateStatus: async (id, delivery_status) => {
    const { data } = await apiClient.patch(`/deliveries/${id}/status`, {
      delivery_status,
    });
    return data;
  },
  updatePaymentStatus: async (id, payment_status) => {
    const { data } = await apiClient.patch(`/deliveries/${id}/payment_status`, {
      payment_status,
    });
    return data;
  },
};
