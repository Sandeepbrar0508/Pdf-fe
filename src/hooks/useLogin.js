// src/hooks/useLogin.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { login } from '@/api/authApi';
import { toast } from 'react-toastify';

export const useLogin = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: login,
        onSuccess: (data) => {
            localStorage.setItem('auth', JSON.stringify(data));
            queryClient.setQueryData(['auth'], data);
            toast.success('Logged in successfully!');
            router.push('/');
        },
        onError: (error) => {
            console.error('Login error:', error);
        },
    });
};