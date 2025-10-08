// src/hooks/useCreateSubscription.ts
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { cancelSubscription } from '@/api/plans';

export const useCancelSubscription = () => {
  return useMutation({
    mutationFn: ( token ) => cancelSubscription(token),
    onSuccess: () => {
      toast.success('Subscription cancelled successfully.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to cancel subscription');
    },
  });
};