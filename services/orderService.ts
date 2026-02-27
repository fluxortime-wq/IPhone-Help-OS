import { ServiceOrder, DashboardStats, OrderStatus } from '../types';

const API_URL = '/api/orders';

export const getOrders = async (): Promise<ServiceOrder[]> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return await response.json();
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
};

export const saveOrder = async (order: ServiceOrder): Promise<void> => {
  try {
    const orders = await getOrders();
    const existing = orders.find(o => String(o.id) === String(order.id));
    
    if (existing) {
      await fetch(`${API_URL}/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
    }
  } catch (error) {
    console.error('Error saving order:', error);
    throw error;
  }
};

export const deleteOrder = async (id: string): Promise<void> => {
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error('Error deleting order:', error);
    throw error;
  }
};

export const generateOrderId = async (): Promise<string> => {
  const orders = await getOrders();
  const maxId = orders.reduce((max, order) => {
    const num = parseInt(String(order.id), 10);
    return !isNaN(num) && num > max ? num : max;
  }, 0);
  const nextId = maxId + 1;
  return String(nextId).padStart(3, '0');
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const orders = await getOrders();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const totalOrders = orders.length;
  const activeOrders = orders.filter(o => 
    o.status !== OrderStatus.FINISHED && o.status !== OrderStatus.DELIVERED
  ).length;

  const completedThisMonth = orders.filter(o => {
    if (o.status !== OrderStatus.FINISHED && o.status !== OrderStatus.DELIVERED) return false;
    const d = new Date(o.finishedAt || o.createdAt);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  const revenue = orders.reduce((acc, curr) => {
    if (curr.status === OrderStatus.FINISHED || curr.status === OrderStatus.DELIVERED) {
      return acc + (curr.totalValue || 0);
    }
    return acc;
  }, 0);

  return {
    totalOrders,
    activeOrders,
    revenue,
    completedThisMonth
  };
};
