import { api } from './client';
import { Alert, CreateAlertInput } from '../types';

export async function fetchAlerts(): Promise<Alert[]> {
  const { data } = await api.get<Alert[]>('/api/alerts');
  return data;
}

export async function createAlert(input: CreateAlertInput): Promise<Alert> {
  const { data } = await api.post<Alert>('/api/alerts', input);
  return data;
}

export async function deleteAlert(id: string): Promise<void> {
  await api.delete(`/api/alerts/${id}`);
}
