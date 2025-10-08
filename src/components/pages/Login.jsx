// src/components/Login.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaEye, FaEyeSlash, FaLock, FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import { useLogin } from '@/hooks/useLogin';
import { EmailIcon, GoogleIcon, LockIcon } from '../../../public/assets/icons/Icons';


export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { mutate: login, isPending, error: mutationError } = useLogin();
  const router = useRouter();

  // Loading state for redirect check
  const [checkingAuth, setCheckingAuth] = useState(true);
  useEffect(() => {
    const auth = typeof window !== 'undefined' ? localStorage.getItem('auth') : null;
    if (auth) {
      router.push('/');
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  if (checkingAuth) {
    return <div className="flex items-center justify-center h-screen text-white text-xl">Loading...</div>;
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setError('All fields are required');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      setError('Please provide a valid email address');
      return;
    }

    login(
      { email: formData.email, password: formData.password },
      {
        onError: (err) => {
          setError(err.message || 'Login failed');
        },
      }
    );
  };

  const handleGoogleLogin = () => {
    const rootUrl = process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth';
    const options = {
      redirect_uri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI,
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      access_type: 'offline',
      response_type: 'code',
      prompt: 'consent',
      scope: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
      ].join(' '),
    };

    const queryString = new URLSearchParams(options).toString();
    window.location.href = `${rootUrl}?${queryString}`;
  };

  return (
    <>
      <div className='space-y-2 sm:space-y-4 mb-6 sm:mb-8'>
        <h2 className='text-center text-white text-xl sm:text-3xl font-medium'>Log in to your account</h2>
        <p className='text-center text-white text-sm sm:text-lg'>Enter your Log-in Credentials.</p>
        {/* <button className="my-2 flex items-center gap-2 cursor-pointer text-white rounded" onClick={() => router.back()}>
          <FaArrowLeft /> Back
        </button> */}
      </div>
      <div className="auth-card">
        {(error || mutationError) && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error || mutationError?.message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 sm:py-4 px-4 text-sm sm:text-base sm:px-5 border border-[var(--border-color)] rounded-2xl text-black font-medium flex items-center cursor-pointer"
          >
            <GoogleIcon />
            <span className='text-center w-full block'>Login with Google</span>
          </button>
          <div className="my-4 flex items-center">
            <div className="h-px flex-1 bg-[var(--border-color)]"></div>
            <span className="px-2 text-xs sm:text-sm text-[var(--secondary)] uppercase">OR LOGIN WITH EMAIL</span>
            <div className="h-px flex-1 bg-[var(--border-color)]"></div>
          </div>
          <div className="mb-4">
            <label
              htmlFor="email"
            >
              Email
            </label>
            <div className="form-control-container">
              <span className="input-icon">
                <EmailIcon />
              </span>

              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                className="auth-input"
                placeholder="Example@gmail.com"
                required
              />
            </div>
          </div>
          <div className="mb-4">
            <label
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative mt-1">
              <div className="form-control-container">
                <span className="input-icon flex items-center justify-center">
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="me-3 sm:me-4 flex items-center justify-center text-[var(--secondary)] h-8 w-8 min-w-8 rounded-full bg-[#FAFAFA]"
                >
                  {showPassword ? (
                    <FaRegEyeSlash className="h-5 w-5 text-[#263238]" />
                  ) : (
                    <FaRegEye className="h-5 w-5 text-[#263238]" />
                  )}
                </button>
              </div>
            </div>
          </div>
          {/* Remember Me & Forgot Password */}
          <div className="mb-6 flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 mb-0 cursor-pointer text-[var(--secondary)]">
              <input type="checkbox" className="rounded focus:ring-blue-500" />
              Remember me
            </label>
            <Link href="/forget-password" className="text-[var(--primary)] hover:underline">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full btn btn-primary rounded-2xl"
          >
            {isPending ? "Logging in..." : "Login"}
          </button>
        </form >
        <p className="mt-6 sm:mt-8 text-center text-sm sm:text-lg text-[var(--secondary)]">
          Don't have an account?{' '}
          <Link href="/signup" className="text-[var(--primary)] font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div >
    </>
  );
}