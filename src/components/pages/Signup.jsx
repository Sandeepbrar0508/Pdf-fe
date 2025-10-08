// src/components/Signup.tsx
"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaRegEye,
  FaRegEyeSlash,
} from "react-icons/fa";
import { useSignup } from "@/hooks/useSignup";
import {
  EmailIcon,
  GoogleIcon,
  LockIcon,
} from "../../../public/assets/icons/Icons";

export default function Signup() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { mutate: signup, isPending, error: mutationError } = useSignup();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const [checkingAuth, setCheckingAuth] = useState(true);
  useEffect(() => {
      const auth = typeof window !== 'undefined' ? localStorage.getItem('auth') : null;
      if (auth) {
        router.push('/');
      } else {
        setCheckingAuth(false);
      }
    }, [router]);
  const onSubmit = (data) => {
    setError("");
    signup(
      { email: data.email, password: data.password, name: data.fullname },
      {
        onError: (err) => {
          setError(err.message || "Signup failed");
        },
      }
    );
  };

  const handleGoogleLogin = () => {
    const rootUrl =
      process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ||
      "https://accounts.google.com/o/oauth2/v2/auth";
    const options = {
      redirect_uri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI,
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      access_type: "offline",
      response_type: "code",
      prompt: "consent",
      scope: [
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
      ].join(" "),
    };

    const queryString = new URLSearchParams(options).toString();
    window.location.href = `${rootUrl}?${queryString}`;
  };

  return (
    <>
      <div className="space-y-2 sm:space-y-4 mb-6 sm:mb-8">
        <h2 className="text-center text-white text-xl sm:text-3xl font-medium">
          Create Your Account
        </h2>
        <p className="text-center text-white text-sm sm:text-lg">
          Sign up to start accepting payments and donations in minutes.
        </p>
        {/* <button className="my-2 flex items-center gap-2 cursor-pointer text-white rounded" onClick={() => router.back()}>
          <FaArrowLeft /> Back
        </button> */}
      </div>

      <div className="auth-card">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 sm:space-y-6"
        >
          {/* google login */}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 sm:py-4 px-4 sm:px-5 border text-sm sm:text-base border-[var(--border-color)] rounded-2xl text-black font-medium flex items-center cursor-pointer"
          >
            <GoogleIcon />
            <span className="text-center w-full block">Login with Google</span>
          </button>
          {(error || mutationError) && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
              {error || mutationError?.message}
            </div>
          )}
          {/* divider */}
          <div className="my-4 flex items-center">
            <div className="h-px flex-1 bg-[var(--border-color)]"></div>
            <span className="px-2 text-xs sm:text-sm text-[var(--secondary)] uppercase">
              OR SIGN UP WITH EMAIL
            </span>
            <div className="h-px flex-1 bg-[var(--border-color)]"></div>
          </div>
          {/* email input */}
          <div className="relative">
            <label htmlFor="fullname">Full Name</label>
            <div className="form-control-container">
              <span className="input-icon">
                <EmailIcon />
              </span>

              <input
                type="text"
                {...register("fullname", { required: true })}
                className="auth-input"
                placeholder="Enter Full Name"
                id="fullname"
              />
            </div>
            {errors.fullname && (
              <span className="text-red-500 text-xs">
                Full Name is required
              </span>
            )}
          </div>
          {/* email input */}
          <div className="relative">
            <label htmlFor="email">Email</label>
            <div className="form-control-container">
              <span className="input-icon">
                <EmailIcon />
              </span>

              <input
                type="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Please provide a valid email address",
                  },
                })}
                className="auth-input"
                placeholder="Example@gmail.com"
                id="email"
              />
            </div>
            {errors.email && (
              <span className="text-red-500 text-xs">
                {errors.email.message}
              </span>
            )}
          </div>
          {/* password input */}
          <div className="relative">
            <label htmlFor="password">Create Password</label>
            <div className="form-control-container">
              <span className="input-icon">
                <LockIcon />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                className="auth-input"
                placeholder="Enter your password"
                id="password"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="me-3 sm:me-4 cursor-pointer flex items-center justify-center text-[var(--secondary)] h-8 w-8 min-w-8 rounded-full bg-[#FAFAFA]"
              >
                {showPassword ? (
                  <FaRegEyeSlash className="h-5 w-5 text-[#263238]" />
                ) : (
                  <FaRegEye className="h-5 w-5 text-[#263238]" />
                )}
              </button>
            </div>
            {errors.password && (
              <span className="text-red-500 text-xs">
                {errors.password.message}
              </span>
            )}
          </div>
          {/* confirn password */}
          <div className="relative">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="form-control-container">
              <span className="input-icon">
                <LockIcon />
              </span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Confirm Password is required",
                  validate: (value) =>
                    value === watch("password") || "Passwords do not match",
                })}
                className="auth-input"
                placeholder="Confirm your password"
                id="confirmPassword"
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="me-3 sm:me-4 cursor-pointer flex items-center justify-center text-[var(--secondary)] h-8 w-8 min-w-8 rounded-full bg-[#FAFAFA]"
              >
                {showConfirmPassword ? (
                  <FaRegEyeSlash className="h-5 w-5 text-[#263238]" />
                ) : (
                  <FaRegEye className="h-5 w-5 text-[#263238]" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="text-red-500 text-xs">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full btn btn-primary mt-4"
          >
            {isPending ? "Signing up..." : "Sign Up"}
          </button>
        </form>
        <p className="mt-6 sm:mt-8 text-center text-sm sm:text-lg text-[var(--secondary)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[var(--primary)] font-medium hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </>
  );
}
