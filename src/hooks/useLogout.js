// src/hooks/useLogout.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { logout } from '@/api/authApi';

export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      localStorage.removeItem('auth');
      queryClient.setQueryData(['auth'], null);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
      toast.success('Logged out successfully!');
      router.push('/login');
    },
    onError: (error) => {
      toast.error(error.message || 'Logout failed');
    },
  });
};