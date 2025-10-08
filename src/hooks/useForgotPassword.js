// src/hooks/useForgotPassword.js
'use client';
import { forgotPasswordApi } from '@/api/authApi';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';



export const useForgotPassword = () => {
  return useMutation({
    mutationFn: forgotPasswordApi,
    onSuccess: (data) => {
      toast.success(data.message || 'Password reset email sent!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to send reset email');
    },
  });
};
