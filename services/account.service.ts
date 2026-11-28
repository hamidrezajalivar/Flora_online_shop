import { apiClient } from './apiClient';
import type { Address } from '@/types/flora';

export interface CreateAddressPayload {
  title: string;
  recipientName?: string;
  phone?: string;
  province?: string;
  city: string;
  postalAddress: string;
  postalCode?: string;
  isDefault?: boolean;
}

export const accountService = {
  async listAddresses(): Promise<Address[]> {
    const response = await apiClient.get<{ addresses: Address[] }>('/account/addresses');
    return response.data.addresses;
  },

  async addAddress(payload: CreateAddressPayload): Promise<Address[]> {
    const response = await apiClient.post<{ address: Address; addresses?: Address[] }>(
      '/account/addresses',
      payload
    );
    return response.data.addresses ?? [response.data.address];
  },

  async deleteAddress(id: string): Promise<Address[]> {
    const response = await apiClient.delete<{ success: boolean; addresses?: Address[] }>(
      '/account/addresses',
      { params: { id } }
    );
    return response.data.addresses ?? [];
  },
};
