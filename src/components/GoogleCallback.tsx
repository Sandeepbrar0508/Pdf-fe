// app/auth/google/GoogleCallback.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useGoogleLogin } from '@/hooks/useGoogleLogin';

export default function GoogleCallback() {
    const [error, setError] = useState<string | null>(null);
    const searchParams = useSearchParams();
    const { mutate: googleLogin, isPending, error: mutationError } = useGoogleLogin();

    useEffect(() => {
        const code = searchParams?.get('code');

        if (!code) {
            setError('No code found in URL. Google login failed.');
            return;
        }

        googleLogin(
            { code },
            {
                onError: (err) => {
                    setError(err?.message || 'Login failed');
                },
            }
        );
    }, [searchParams, googleLogin]);

    if (error || mutationError) {
        return <div className="text-red-500">Error: {error || mutationError?.message}</div>;
    }

    return (
        <div>
            {isPending ? (
                <div>Logging in via Google...</div>
            ) : (
                <div>Redirecting...</div>
            )}
        </div>
    );
}
