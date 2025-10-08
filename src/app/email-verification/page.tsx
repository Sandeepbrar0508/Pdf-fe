'use client';

import Link from "next/link";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from 'next/navigation';
import { useVerifyOtp } from '@/hooks/useVerifyOtp';
import OtpInput from 'react-otp-input';

function EmailVerificationInner() {
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const searchParams = useSearchParams();
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) setEmail(emailParam);
  }, [searchParams]);
  const router = useRouter();
  const { mutate, isPending } = useVerifyOtp();
  return (
    <>
      <div className="space-y-4 mt-1 sm:mt-4">
        <h2 className="text-center text-white text-xl sm:text-3xl font-medium">
          Email Verification
        </h2>
      </div>

      <div className="auth-card mt-6 sm:mt-8">
        <h2 className="text-xl sm:text-3xl font-semibold text-[var(--primary)] mb-8">Verify Your Email</h2>
        <form className="space-y-6 sm:space-y-8" onSubmit={e => {
          e.preventDefault();
          if (!otp || otp.length !== 6 || !email) return;
          mutate(
            { otp, email },
            {
              onSuccess: () => {
                router.push(`/reset-password?email=${encodeURIComponent(email)}`);
              }
            }
          );
        }}>
          <label htmlFor="" className="mb-3 text-black font-medium">Enter OTP</label>
          <div className="relative flex items-center gap-2 sm:gap-3 otp-input-container">
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              renderInput={(props: any) => <input {...props} disabled={isPending} />}
            />
          </div>
          <button
            type="submit"
            className="w-full btn btn-primary mt-6"
            disabled={isPending}
          >
            {isPending ? 'Verifying...' : 'Submit'}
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
}

export default function ForgetPassword() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EmailVerificationInner />
    </Suspense>
  );
}
// ...existing code...
// Removed duplicate default export
