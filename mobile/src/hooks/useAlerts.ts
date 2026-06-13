import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createAlert, deleteAlert, fetchAlerts } from '../api/alerts.api';
import { CreateAlertInput } from '../types';

export function useAlerts() {
  const query = useQuery({ queryKey: ['alerts'], queryFn: fetchAlerts });
  return {
    alerts: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export function useCreateAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAlertInput) => createAlert(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

export function useDeleteAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAlert(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}
