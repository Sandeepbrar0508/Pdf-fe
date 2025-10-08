'use client';
import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { EmailIcon } from "../../../public/assets/icons/Icons";
import { useForgotPassword } from "@/hooks/useForgotPassword";

const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const router = useRouter();
  const { mutate, isPending } = useForgotPassword();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;
    mutate(
      { email },
      {
        onSuccess: () => {
          router.push(`/email-verification?email=${encodeURIComponent(email)}`);
        }
      }
    );
  };

  return (
    <>
      <div className="space-y-2 sm:space-y-4 mb-6 sm:mb-8">
        <h2 className="text-center text-white text-xl sm:text-3xl font-medium">
          Forgot Password
        </h2>
        <p className="text-center text-white text-sm sm:text-lg">
          Enter your email and we&apos;ll email you instructions on
          <br className="hidden sm:block" /> how to reset your password!
        </p>
      </div>

      <div className="auth-card">
        <form className="space-y-6 sm:space-y-8" onSubmit={handleSubmit}>
          {/* email input */}
          <div className="relative">
            <label htmlFor="email">Email</label>
            <div className="form-control-container">
              <span className="input-icon">
                <EmailIcon />
              </span>
              <input
                type="email"
                name="email"
                id="email"
                className="auth-input"
                placeholder="Example@gmail.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isPending}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full btn btn-primary"
            disabled={isPending}
          >
            {isPending ? "Sending..." : "Send Email"}
          </button>
        </form>
        <p className="mt-6 sm:mt-8 text-center flex items-center gap-2 justify-center text-sm sm:text-lg text-[var(--secondary)]">
          Back to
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
};

export default ForgetPassword;
