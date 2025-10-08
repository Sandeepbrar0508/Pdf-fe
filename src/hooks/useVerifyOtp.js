// src/hooks/useVerifyOtp.js
'use client';
import { verifyOtpApi } from '@/api/authApi';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';



export const useVerifyOtp = () => {
  return useMutation({
    mutationFn: verifyOtpApi,
    onSuccess: (data) => {
      toast.success(data.message || 'OTP verified successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'OTP verification failed');
    },
  });
};
