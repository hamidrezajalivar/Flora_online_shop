import { apiClient } from './apiClient';

export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export const contactService = {
  async submitInquiry(payload: ContactPayload): Promise<{ referenceCode: string; message: string }> {
    const response = await apiClient.post<{ referenceCode: string; message: string }>(
      '/contact',
      payload
    );
    return response.data;
  },
};
