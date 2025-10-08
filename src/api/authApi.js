
const baseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

export const login = async (credentials) => {
  const response = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Login failed');
  }
  return response.json();
};

export const signup = async (credentials) => {
  const response = await fetch(`${baseUrl}/api/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });
  if (!response.ok) {
    const error = await response.json();
    console.log('err',error);
    throw new Error(error.message || 'Signup failed');
  }
  return response.json();
};

export const logout = async () => {
  localStorage.removeItem('auth');
};

export const googleLogin = async (code) => {
  const response = await fetch(`${baseUrl}/api/auth/google`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(code),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Login failed');
  }
  return response.json();
};


export const forgotPasswordApi = async (data) => {
  const response = await fetch(`${baseUrl}/api/forgot-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to send reset email');
  }
  return response.json();
};

export const verifyOtpApi = async (data) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'OTP verification failed');
  }
  return response.json();
};

export const resetPasswordApi = async (data) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'OTP verification failed');
  }
  return response.json();
};