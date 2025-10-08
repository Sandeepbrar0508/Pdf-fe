import { resetPasswordApi } from '@/api/authApi';
import { useState } from 'react';


export const useResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const resetPassword = async ({ email, password }) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await resetPasswordApi({ email, password });
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return { resetPassword, loading, error, success };
};
