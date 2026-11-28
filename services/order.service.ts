import { apiClient } from './apiClient';
import type { CartItem, Order } from '@/types/flora';

export interface CreateOrderPayload {
  items: CartItem[];
  couponCode?: string;
  shippingAddress: {
    title: string;
    recipientName: string;
    phone: string;
    province: string;
    city: string;
    postalAddress: string;
    postalCode: string;
  };
  deliverySlot: string;
  paymentMethod: 'ONLINE_GATEWAY' | 'CASH_ON_DELIVERY';
  giftNote?: string;
}

export const orderService = {
  async getMyOrders(): Promise<Order[]> {
    const response = await apiClient.get<{ orders: Order[] }>('/orders');
    return response.data.orders;
  },

  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    const response = await apiClient.post<{ order: Order }>('/orders', payload);
    return response.data.order;
  },
};
